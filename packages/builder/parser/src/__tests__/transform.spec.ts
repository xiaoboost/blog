import { expect, describe, it } from '@blog/test-toolkit';
import type { Mdx, TemplateAsset } from '@blog/types';
import { getAttribute, getChildrenContent, visit } from '../ast/walk';
import { transform } from '../post';
import { compilePost, postSource } from './helpers';

describe('post compile pipeline', () => {
  it('Slide 自动资源使用编码后的文章目录，避开作者已有的变量名', async () => {
    const pathname = '/posts/中文 空格+&/';
    const request = `assets:./**/*.{script,jss}.ts?outDir=${encodeURIComponent(pathname)}`;
    const post = await compilePost('export const __slideAssets = 42;\n\n# 正文', `template: slide\npathname: ${pathname}\n`, false, {
      '@blog/template-slide': ['/styles/slide.css'],
      [request]: ['/posts/example/styles/article.css'],
    });
    expect(post.resources.getAssetNames()).deep.eq(['/styles/slide.css', '/posts/example/styles/article.css']);
    expect(post.config).deep.eq({});
    expect(post.code).contain('const __slideAssets = 42');
  });

  it('多个 assets: 导入按声明顺序合并，普通 script import 不再隐式加入资源', async () => {
    const post = await compilePost([
      "import scripts from 'assets:./scripts/*.ts';",
      "import styles from 'assets:./styles/*.jss.ts';",
      "import './manual.script';",
      '',
      '# 正文',
    ].join('\n'), '', false, {
      '@blog/template-post': ['/post.css'],
      'assets:./scripts/*.ts': ['/article.js'],
      'assets:./styles/*.jss.ts': ['/article.css'],
      './manual.script': ['/manual.js'],
    });
    expect(post.resources.getAssetNames()).deep.eq(['/post.css', '/article.js', '/article.css']);
  });

  it('文章发布配置和简介传给渲染组件，普通文章不扫描幻灯片资源', async () => {
    const post = await compilePost('{props.post.description}', [
      'description: 中文简介',
      'pathname: custom/path',
      'public: false',
      'toc: false',
      'draft: true',
      'tags: [标签甲, 标签乙]',
      '',
    ].join('\n'));
    const { data } = post;
    expect(post.config.wordCount).eq(0);
    expect(data).include({ public: false, toc: false, draft: true });
    expect(data.tags.map(({ name }) => name)).deep.eq(['标签甲', '标签乙']);
    expect(data.filePath).eq('/test/post.mdx');
    expect(post.code).not.contain('assets:');
    expect(post.default({ post: data })).deep.eq({
      type: 'Fragment', props: { children: '中文简介' },
    });
    expect(post.resources.getAssetNames()).deep.eq(['@blog/template-post']);
  });

  it('按包收集手写组件 import、去重、保留顺序，并支持指定模板', async () => {
    const post = await compilePost([
      "import { MathInline } from '@blog/mdx-katex';",
      "import { MathBlock } from '@blog/mdx-katex';",
      "import * as Font from '@blog/mdx-font-block';",
      "import '@blog/mdx-typo';",
      "import { Other } from './other';",
      '',
      '<MathInline>x</MathInline>',
    ].join('\n'), 'template: custom\n');
    expect(post.resources.getAssetNames()).deep.eq([
      '@blog/template-custom',
      '@blog/mdx-katex',
      '@blog/mdx-font-block',
      '@blog/mdx-typo',
    ]);
  });

  it('文章合并保留模板及组件的 head 脚本、标签属性和预加载声明', async () => {
    const resources: Record<string, TemplateAsset[]> = {
      '@blog/template-post': [
        { src: '/early.js', position: 'head', defer: true },
        { href: '/layout.css', media: 'screen' },
        { href: '/later.css', as: 'style' },
      ],
      '@blog/mdx-typo': [
        '/early.js',
        {
          src: '/component.js',
          type: 'module',
          async: true,
          crossOrigin: 'anonymous',
        },
        { href: '/component.css', media: 'print', crossOrigin: 'use-credentials' },
        {
          href: '/font.woff2',
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous',
        },
      ],
    };
    // 同时验证 estree 和格式化后的模块源码，不依赖测试替身重建资源配置。
    for (const format of [false, true]) {
      const post = await compilePost(
        'import { Intro } from "@blog/mdx-typo";\n\n<Intro>正文</Intro>', '', format, resources,
      );
      expect(post.resources.getPreScripts()).deep.eq([{ src: '/early.js', defer: true }]);
      expect(post.resources.getScripts()[0]).include({ src: '/component.js', type: 'module', async: true });
      expect(post.resources.getStyles().map(({ media }) => media)).deep.eq(['screen', 'print']);
      expect(post.resources.getPreloadAssets().map(({ href }) => href)).deep.eq(['/later.css', '/font.woff2']);
    }
  });

  it('导出精简的 mdast，保留目录、字体和代码扫描所需的数据', async () => {
    const rawCode = 'import { value } from "example-package";\nconst text = `中文 ${value}`;';
    const source = [
      "import { FontBlock } from '@blog/mdx-font-block';",
      '',
      '# 中文 {name}**标题**',
      '',
      '![图片](../images/image.jpg)',
      '',
      '<FontBlock src="../fonts/font.otf">字体内容</FontBlock>',
      '',
      `\`\`\`ts?lsp&visible=false\n${rawCode}\n\`\`\``,
      '',
      '$x$ 与 ~~删除线~~',
      '',
      '| 表头 |',
      '| --- |',
      '| 值 |',
    ].join('\n');
    const { data } = await compilePost(source);
    const nodes: Mdx.Nodes[] = [];
    visit(data.ast, (node) => nodes.push(node));
    const heading = nodes.find((node) => node.type === 'heading')!;
    expect(getChildrenContent(heading)).eq('中文 标题');
    expect(heading.depth).eq(1);
    const image = nodes.find((node) => node.type === 'image');
    expect(image?.url).eq('../images/image.jpg');
    const font = nodes.find((node) => node.type === 'mdxJsxFlowElement' && node.name === 'FontBlock');

    if (font?.type !== 'mdxJsxFlowElement') {
      throw new Error('FontBlock 节点丢失');
    }

    expect(getChildrenContent(font)).eq('字体内容');
    expect(getAttribute('src', font.attributes)?.value).eq('../fonts/font.otf');
    const block = nodes.find((node) => node.type === 'mdxJsxFlowElement' && node.name === 'TsCodeBlock');

    if (block?.type !== 'mdxJsxFlowElement') {
      throw new Error('TS 代码节点丢失');
    }

    const expression = block.children[0];

    if (expression.type !== 'mdxFlowExpression') {
      throw new Error('代码表达式丢失');
    }

    expect(JSON.parse(expression.value)).eq(rawCode + '\n');
    expect(nodes.some((node) => node.type === 'delete')).true;
    expect(nodes.some((node) => node.type === 'table')).true;
    expect(JSON.stringify(data.ast)).not.match(/"(?:position|data)":/);
    expect(JSON.stringify(data.ast)).not.contain('"type":"JSXElement"');
  });

  it('并行编译的 LSP、模板和资源配置互不影响', async () => {
    const source = '```ts\nconst a = 1;\n```';
    const [enabled, disabled] = await Promise.all([
      compilePost(source, 'lsp: true\ntemplate: first\n'),
      compilePost(source, 'lsp: false\ntemplate: second\n'),
    ]);
    expect(enabled.resources.getAssetNames()).deep.eq(['@blog/template-first', '@blog/mdx-code-block-typescript']);
    expect(disabled.resources.getAssetNames()).deep.eq(['@blog/template-second']);
    expect(enabled.data.lsp).true;
    expect(disabled.data.lsp).false;
  });

  it('格式化不会改变导出数据、字数、资源与渲染结果', async () => {
    const content = '# 标题\n\n"引号"、反斜杠 \\ 与 $x$\n\n![图](./image.png)';
    const plain = await compilePost(content);
    const formatted = await compilePost(content, '', true);
    expect(formatted.data).deep.eq(plain.data);
    // 标题和正文共八个汉字，忽略公式和图片说明。
    expect(plain.config).deep.eq({ wordCount: 8 });
    expect(formatted.config).deep.eq(plain.config);
    expect(formatted.resources.getAssetNames()).deep.eq(plain.resources.getAssetNames());
    expect(formatted.default()).deep.eq(plain.default());
  });

  it('普通文章的语法错误保留源文件路径、正文和错误行号', async () => {
    const content = '# 标题\n\n{1 + }';
    try {
      await transform(postSource(content), '/test/broken.mdx');
      expect.fail('应当报告错误的表达式');
    }
    catch (error: any) {
      expect(error.filePath).eq('/test/broken.mdx');
      expect(error.codeFrame.content).eq(content);
      expect(error.codeFrame.range.start.line).eq(3);
    }
  });
});
