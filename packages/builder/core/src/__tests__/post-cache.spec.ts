import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import type {
  AssetData,
  BuildContext,
  BuildContextWithPage,
  BuildHook,
  IPage,
  OnResolveArgs,
  RunnerInstance,
  RuntimeContext,
} from '@blog/types';
import { describe, it } from 'mocha';
import { AsyncSeriesHook, AsyncSeriesWaterfallHook } from 'tapable';
import { Builder } from '../builder';
import { Bundler } from '../bundler';
import { PostCache } from '../plugins/post-cache';
import { findChangedPost } from '../plugins/post-cache/selection';

const article = resolve('posts/book/index.md');
const slide = resolve('posts/books/index.mdx');
const chapter = resolve('posts/books/pages/one.tsx');
const data = resolve('posts/books/pages/data.json');
const layout = resolve('templates/layout/Document.tsx');
const list = { type: 'index', outputPath: '/index.html' } as IPage;

function page(filePath: string, path: string, text: string, heading = '第一章') {
  const outputPath = `/${path}/index.html`;
  return {
    type: 'post',
    outputPath,
    data: {
      post: {
        data: {
          filePath,
          template: filePath === slide ? 'slide' : 'post',
          ast: {
            type: 'root',
            children: [{ type: 'heading', children: [{ type: 'text', value: heading }] }],
          },
        },
        config: {},
        resources: { getAssetReferences: () => [] },
      },
    },
    toAsset: () => ({ path: outputPath, content: Buffer.from(text) }),
    getAssets: () => [
      { path: `/${path}/browser-config.js`, content: Buffer.from(text) },
      { path: `/${path}/font.woff2`, content: Buffer.from(text) },
    ],
  } as unknown as IPage<'post'>;
}

/** 复用 Builder 和 Runner，模拟每轮重建的运行时钩子和页面产物。 */
function setup() {
  const builder = new Builder({ watch: true, typeCheck: false });
  const bundler = new Bundler(builder);
  const callbacks: BuildHook[] = [];
  const runner: RunnerInstance = {
    registerHook: (callback) => callbacks.push(callback),
    run: async () => {},
    getOutput: () => {},
  };
  let assets: AssetData[] = [];
  builder.getAssets = () => assets.slice();
  PostCache().apply(builder);
  builder.hooks.bundler.call(bundler);

  return async (
    files: string[],
    posts: IPage[],
    options: { failed?: boolean; shared?: boolean; next?: string[] } = {},
  ) => {
    await builder.hooks.filesChange.promise(files);
    await builder.hooks.start.promise();

    if (options.shared) {
      await bundler.hooks.resolveResult.promise(
        { path: data },
        { importer: article, namespace: 'mdx-loader' } as OnResolveArgs,
      );
    }

    builder.hooks.runner.call(runner);
    assert.equal(callbacks.length, 1);
    const hooks = {
      selectRenderPages: new AsyncSeriesWaterfallHook<[IPage[], BuildContext]>(['pages', 'ctx']),
      afterPageRender: new AsyncSeriesHook<[BuildContextWithPage]>(['ctx']),
      processAssets: new AsyncSeriesWaterfallHook<[AssetData[]]>(['assets']),
    };
    callbacks[0]({ hooks } as RuntimeContext);
    const pages = [...posts, list];
    const ctx = { pages, pagesToRender: pages } as BuildContext;
    const selected = await hooks.selectRenderPages.promise(pages.slice(), ctx);
    assert.deepEqual(ctx.pages, [...posts, list]);
    assert.ok(selected.includes(list));
    ctx.pagesToRender = selected;
    const rendered = selected.filter((item) => item.type === 'post');
    for (const item of rendered) {
      await hooks.afterPageRender.promise({ ...ctx, page: item });
    }
    const output = await hooks.processAssets.promise([
      ...assets,
      ...rendered.flatMap((item) => [item.toAsset(), ...item.getAssets()]),
    ]);

    if (options.next) {
      await builder.hooks.filesChange.promise(options.next);
    }

    builder.getErrors = () => options.failed
      ? [{ project: 'test', name: 'INVALID_PAGE', message: '构建失败' }]
      : [];
    await builder.hooks.buildEnd.promise({ runner, bundler });

    if (!options.failed) {
      assets = output;
    }

    return { rendered, output };
  };
}

describe('PostCache 文章增量渲染', () => {
  it('变化必须全部属于同一个已有目录，处理同名前缀和嵌套目录', () => {
    const find = (...files: string[]) => findChangedPost([article, slide], new Set(files));
    assert.equal(find(chapter, data), slide);
    assert.equal(find(article), article);
    assert.equal(find(article, chapter), undefined);
    assert.equal(find(layout, article), undefined);
    assert.equal(find(), undefined);
    assert.equal(findChangedPost([slide, resolve('posts/index.md')], new Set([chapter])), undefined);
    assert.equal(findChangedPost([slide, resolve('posts/index.md')], new Set([chapter, article])), undefined);
  });

  it('轮流编辑正文和 PPT，复用其他文章上次生成的 HTML、配置和字体', async () => {
    const run = setup();
    const a = page(article, 'book', '正文');
    const b = page(slide, 'books', '旧配置');
    assert.deepEqual((await run([], [a, b])).rendered, [a, b]);
    const updated = page(slide, 'books', '新配置');
    updated.data.post.config.slide = {
      sections: [
        { title: '封面', steps: [] },
        { title: '第二页', chapter: '第一章', steps: [{ duration: 100, actions: [] }] },
      ],
    };
    assert.deepEqual((await run([chapter, data], [a, updated])).rendered, [updated]);
    const expected = structuredClone(updated.data.post.config);
    updated.data.post.config.slide.sections[0].title = '写入后修改';
    const { rendered, output } = await run([article], [a, b]);
    assert.deepEqual(rendered, [a]);
    assert.deepEqual(b.data.post.config, expected);
    const cached = output.filter((file) => file.path.startsWith('/books/'));
    assert.equal(cached.length, 3);
    assert.ok(cached.every((file) => file.content.toString() === '新配置'));

    b.data.post.config.slide!.sections[0].title = '恢复后修改';
    const next = page(slide, 'books', '幻灯片');
    await run([article], [a, next]);
    assert.deepEqual(next.data.post.config, expected);
  });

  it('公共组件、跨目录导入、锚点或入口变化走普通流程，清除已删除文章的产物', async () => {
    const run = setup();
    const a = page(article, 'book', '正文');
    const b = page(slide, 'books', '幻灯片');
    const posts = [a, b];
    await run([], posts);
    assert.deepEqual((await run([layout], posts)).rendered, posts);
    assert.deepEqual((await run([chapter], posts, { shared: true })).rendered, posts);
    const changed = [page(article, 'book', '正文', '新标题'), b];
    assert.deepEqual((await run([article], changed)).rendered, changed);
    const removed = await run([article], [b]);
    assert.deepEqual(removed.rendered, [b]);
    assert.ok(removed.output.every((file) => !file.path.startsWith('/book/')));
    assert.deepEqual((await run([article], posts)).rendered, posts);
  });

  it('构建中的新变化留给下一轮，失败后完整重建再恢复增量', async () => {
    const run = setup();
    const posts = [page(article, 'book', '正文'), page(slide, 'books', '幻灯片')];
    await run([], posts, { next: [chapter] });
    assert.deepEqual((await run([], posts, { failed: true })).rendered, [posts[1]]);
    assert.deepEqual((await run([article], posts)).rendered, posts);
    assert.deepEqual((await run([article], posts)).rendered, [posts[0]]);
  });
});
