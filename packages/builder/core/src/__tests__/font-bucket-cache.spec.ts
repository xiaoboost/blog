import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { GlobalKey } from '@blog/context';
import type { getAccessor } from '@blog/context/runtime';
import type { FontBucket } from '@blog/node';
import { build } from 'esbuild';
import {
  afterEach,
  before,
  beforeEach,
  describe,
  it,
} from 'mocha';

describe('FontBucket 字体缓存', () => {
  const fontRoot = resolve(__dirname, '../../../../utils/node');
  const fontRequire = createRequire(join(fontRoot, 'package.json'));
  let code: string;
  let root: string;
  let file: string;
  let cache: Map<string, unknown>;
  let reads: number;
  let stats: number;
  let subsets: number;
  let failRead: boolean;
  let failSubset: boolean;

  // 模拟 watch 的不同轮次，只有运行时访问器的内存跨 VM 共享。
  function nextBuild(reused: Buffer[] = []) {
    const module = {
      exports: {} as { FontBucket: typeof FontBucket; getAccessor: typeof getAccessor },
    };
    runInNewContext(code, {
      module,
      exports: module.exports,
      [GlobalKey.Memory]: cache,
      require(name: string) {
        if (name === 'subset-font') {
          return async (font: Buffer, text: string) => {
            subsets++;

            if (failSubset) {
              throw new Error('subset failed');
            }

            return Buffer.concat([font, Buffer.from(text)]);
          };
        }

        if (name === 'fs/promises') {
          return {
            stat(path: string) {
              stats++;
              return fs.stat(path);
            },
            readFile(path: string) {
              reads++;
              return failRead ? Promise.reject(new Error('read failed')) : fs.readFile(path);
            },
          };
        }

        return fontRequire(name);
      },
    });
    const { FontBucket: Bucket, getAccessor: accessor } = module.exports;
    const shared = Bucket.createCache(accessor);
    shared.retainSubsets(reused.map((content, i) => ({ path: `${i}.woff2`, content })));
    return async (src: string | Buffer, text?: string) => {
      const input = typeof src === 'string' ? { fontSource: src } : { fontContent: src };
      const bucket = new Bucket(input, shared);

      if (text) {
        bucket.addText(text);
      }

      await bucket.build({ format: ({ path }) => path, minify: text !== undefined });
      return bucket.getFont().content;
    };
  }

  before(async () => {
    const result = await build({
      stdin: {
        contents: `
          export { FontBucket } from './src/font';
          export { getAccessor } from '../../builder/context/src/runtime/accessor';
        `,
        resolveDir: fontRoot,
      },
      bundle: true,
      packages: 'external',
      platform: 'node',
      format: 'cjs',
      write: false,
    });
    code = result.outputFiles![0].text;
  });

  beforeEach(async () => {
    root = await fs.mkdtemp(join(tmpdir(), 'blog-font-cache-'));
    file = join(root, 'font.ttf');
    cache = new Map();
    reads = 0;
    stats = 0;
    subsets = 0;
    failRead = false;
    failSubset = false;
    await fs.writeFile(file, 'AAAA');
  });

  afterEach(async () => {
    await fs.rm(root, { recursive: true, force: true });
  });

  it('同轮并发只检查、读取一次；跨轮未变化复用同一个 Buffer', async () => {
    const get = nextBuild();
    const [content, second] = await Promise.all([get(file), get(file)]);
    assert.equal(second, content);
    assert.equal(await get(file), content);
    assert.equal(stats, 1);
    assert.equal(reads, 1);

    assert.equal(await nextBuild()(file), content);
    assert.equal(stats, 2);
    assert.equal(reads, 1);
  });

  it('同大小文件内容修改后重新读取，其他轮次继续复用', async () => {
    const original = await nextBuild()(file);
    const info = await fs.stat(file);
    await fs.writeFile(file, 'BBBB');
    await fs.utimes(file, info.atime, new Date(info.mtimeMs + 1000));
    const changed = await nextBuild()(file);
    assert.equal(changed.toString(), 'BBBB');
    assert.notEqual(changed, original);
    assert.equal(await nextBuild()(file), changed);
    assert.equal(reads, 2);
  });

  it('字体删除会报错，重新创建后可以读取新内容', async () => {
    await nextBuild()(file);
    await fs.rm(file);
    await assert.rejects(nextBuild()(file), { code: 'ENOENT' });
    await fs.writeFile(file, 'CCCC');
    assert.equal((await nextBuild()(file)).toString(), 'CCCC');
    assert.equal(reads, 2);
  });

  it('读取失败的 Promise 不会跨轮缓存', async () => {
    failRead = true;
    await assert.rejects(nextBuild()(file), /read failed/);
    failRead = false;
    assert.equal((await nextBuild()(file)).toString(), 'AAAA');
    assert.equal(reads, 2);
  });

  it('按字体内容和实际收集的字符复用子集，同一轮合并并发转换', async () => {
    const get = nextBuild();
    const [first, second] = await Promise.all([get(file, 'AAB'), get(file, 'AB')]);
    assert.equal(first, second);
    assert.equal(subsets, 1);

    const again = nextBuild();
    assert.equal(await again(Buffer.from('AAAA'), 'AB'), first);
    assert.equal((await again(file, 'AC')).toString(), 'AAAAAC');
    assert.equal((await again(Buffer.from('BBBB'), 'AB')).toString(), 'BBBBAB');
    assert.equal(subsets, 3);
    assert.equal(reads, 1);
  });

  it('更换原字体后，同一路径和文字也需要重新生成', async () => {
    await nextBuild()(file, 'ABC');
    await fs.writeFile(file, 'CHANGED');
    assert.equal((await nextBuild()(file, 'ABC')).toString(), 'CHANGEDABC');
    assert.equal(subsets, 2);
  });

  it('跳过页面渲染时，仅保留仍在输出中的字体子集', async () => {
    const first = nextBuild();
    const a = await first(file, 'A');
    const b = await first(file, 'B');
    nextBuild([a]);
    nextBuild([a]);
    const again = nextBuild();
    assert.equal(await again(file, 'A'), a);
    assert.notEqual(await again(file, 'B'), b);
    assert.equal(subsets, 3);
  });

  it('子集化失败后可以重试，未使用的子集不再保留', async () => {
    const get = nextBuild();
    failSubset = true;
    await assert.rejects(get(file, 'A'), /subset failed/);
    failSubset = false;
    const first = await get(file, 'A');
    assert.equal(await nextBuild()(file, 'A'), first);
    await nextBuild()(file, 'B');
    assert.notEqual(await nextBuild()(file, 'A'), first);
    assert.equal(subsets, 4);
  });
});
