import {
  mkdtemp,
  mkdir,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, normalize } from 'node:path';
import { expect, describe, it } from '@blog/test-toolkit';
import { parsePath, createResolver } from '../utils/resolve';

describe('parsePath', () => {
  it('区分无参数路径和同时带开关、键值的路径', () => {
    expect(parsePath('/file.ts').query).deep.eq({});
    const result = parsePath('/file.ts?raw&lang=zh');
    expect(result.basic).eq('/file.ts');
    expect(result.rawQuery).eq('raw&lang=zh');
    expect(result.query).deep.eq({ raw: true, lang: 'zh' });
  });
});

describe('createResolver', () => {
  it('同一 importer 切换 resolveDir 不复用另一个目录的缓存', async () => {
    const root = await mkdtemp(join(tmpdir(), 'blog-resolve-dir-'));

    try {
      const resolve = createResolver({ root });
      const importer = join(root, 'index.mdx');

      for (const name of ['one', 'two']) {
        const resolveDir = join(root, name);
        await mkdir(resolveDir);
        await writeFile(join(resolveDir, 'font.ttf'), name);
        expect(normalize(resolve('./font.ttf', { importer, resolveDir }).path))
          .eq(join(resolveDir, 'font.ttf'));
      }
    }
    finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it('外链、内置模块和指定依赖保留原路径，外链参数单独传递', () => {
    const resolve = createResolver({ root: '/', external: ['react'] });
    for (const path of ['fs', 'react', 'https://example.com/style.css']) {
      expect(resolve(path)).include({ external: true, path });
    }
    expect(resolve('https://example.com/font.woff?raw').suffix).eq('raw');
  });
});
