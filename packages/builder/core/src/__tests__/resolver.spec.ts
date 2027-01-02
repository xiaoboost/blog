import { rejects } from 'node:assert/strict';
import {
  mkdtemp,
  mkdir,
  writeFile,
  rm,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'path';
import { expect, describe, it } from '@blog/test-toolkit';
import type { BuilderPlugin, OnResolveArgs } from '@blog/types';
import { build } from 'esbuild';
import { Builder } from '../builder';
import { Bundler } from '../bundler';
import { BridgePlugin } from '../bundler/bridge';
import { PathLoader } from '../plugins/path-loader';
import { Resolver } from '../plugins/resolver';
import { JsPdfExternals } from '../plugins/script-loader/builder/jspdf-externals';
import { createResolver } from '../utils/resolve';

function resolver(plugin: BuilderPlugin, root = join(__dirname, '../..'), platform: 'node' | 'browser' = 'node') {
  const builder = new Builder({ root });
  const bundler = new Bundler(builder);
  builder.resolve = createResolver({ root });
  plugin.apply(builder);
  builder.hooks.bundler.call(bundler);
  bundler.hooks.initialization.call({ platform });
  return (path: string, kind: OnResolveArgs['kind'], importer = join(root, 'entry.ts')) =>
    bundler.hooks.resolve.promise({
      path,
      kind,
      importer,
      namespace: 'file',
      resolveDir: root,
      pluginData: undefined,
      with: {},
    });
}

async function bundleCss(contents: string) {
  const builder = new Builder({ root: join(__dirname, '../..') });
  const bundler = new Bundler(builder);
  Resolver().apply(builder);
  builder.hooks.bundler.call(bundler);

  return build({
    stdin: {
      contents,
      loader: 'css',
      sourcefile: 'index.jss.css',
      resolveDir: builder.root,
    },
    bundle: true,
    write: false,
    logLevel: 'silent',
    plugins: [BridgePlugin(bundler, builder)],
  });
}

describe('Resolver 插件', () => {
  it('浏览器构建选择 browser 条件，服务端保留 node 条件，并允许 cjs 入口', async () => {
    const root = await mkdtemp(join(tmpdir(), 'blog-resolver-conditions-'));
    try {
      const dependency = join(root, 'node_modules', 'conditional');
      await mkdir(dependency, { recursive: true });
      await writeFile(join(dependency, 'package.json'), JSON.stringify({
        name: 'conditional',
        exports: { node: './server.cjs', browser: './browser.cjs' },
      }));
      await writeFile(join(dependency, 'server.cjs'), 'module.exports = "server";');
      await writeFile(join(dependency, 'browser.cjs'), 'module.exports = "browser";');

      for (const platform of ['node', 'browser'] as const) {
        const result = await resolver(Resolver(), root, platform)('conditional', 'import-statement');
        expect(basename(result!.path!)).eq(platform === 'node' ? 'server.cjs' : 'browser.cjs');
      }
    }
    finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('CSS 引用资源时保留路径，JS 导入交给模块加载，两者都监听原文件', async () => {
    const resolve = resolver(PathLoader({ test: /\.json$/ }));
    for (const kind of ['url-token', 'import-statement'] as const) {
      const result = await resolve('./package.json', kind);
      expect(result?.external, kind).eq(kind === 'url-token');
      expect(result?.watchFiles, kind).deep.eq([result?.path]);
    }
    expect(await resolve('./other.css', 'url-token')).undefined;
  });

  it('仅排除 jsPDF 动态引用的可选依赖，保留普通模块和必需依赖', async () => {
    const resolve = resolver(JsPdfExternals());
    const importer = 'D:\\blog\\node_modules\\.pnpm\\jspdf@4.2.1\\node_modules\\jspdf\\dist\\jspdf.es.min.js';
    for (const path of ['html2canvas', 'dompurify', 'canvg']) {
      expect(await resolve(path, 'dynamic-import', importer)).include({ path, external: true });
    }
    expect(await resolve('html2canvas', 'dynamic-import')).undefined;
    expect(await resolve('html2canvas', 'import-statement', importer)).undefined;
    expect(await resolve('fflate', 'dynamic-import', importer)).undefined;
  });

  it('CSS 中的 SVG 数据与外链保留原值，只有本地文件校验后缀', async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0.6L1 3"/></svg>';
    const data = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    const url = 'https://example.com/image.asset';
    const result = await bundleCss(`.image { background: url("${data}"), url("${url}"); }`);
    expect(result.outputFiles![0].text).include(data).include(url);
    await rejects(bundleCss('.image { background-image: url("./README.md"); }'), /未知的文件后缀.*\.md/);
  });
});
