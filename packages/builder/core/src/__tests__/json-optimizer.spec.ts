import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import {
  after,
  before,
  describe,
  it,
} from 'mocha';
import { Builder } from '../builder';
import { Bundler } from '../bundler';
import { BridgePlugin } from '../bundler/bridge';
import { JsonOptimizer, optimizeJson } from '../plugins/json-optimizer';
import { encode } from '../plugins/json-optimizer/encode';
import { decode } from '../plugins/json-optimizer/runtime';
import { Resolver } from '../plugins/resolver';

function roundTrip(values: unknown[]) {
  const packed = encode(values);
  const restored = decode(packed.layout, packed.base64);
  assert.deepEqual(restored, values);
  assert.equal(JSON.stringify(restored), JSON.stringify(values));
  return restored;
}

describe('JSON 分列编解码', () => {
  it('还原不同字段顺序、可选字段、嵌套数组和空值，同值对象不共享引用', () => {
    const values = Array.from({ length: 400 }, (_, i) => ({
      id: i,
      ...(i % 3 ? { tag: i % 2 ? '甲' : null } : {}),
      name: '书名「你」\n𠮷 🐈 ' + i,
      scores: i % 2 ? [1.25, null, 3] : [],
      links: i % 3 ? [{ next: i }, { next: -i - 1 }] : [],
      props: i % 2 ? { a: 1, b: 2 } : { b: 2, a: 1 },
    }));
    const result = roundTrip(values) as typeof values;
    assert.notEqual(result[0].props, result[2].props);
    assert.notEqual(result[0].scores, result[2].scores);
  });

  it('还原连续编号、整数边界、重复小数、特殊键和混合值', () => {
    roundTrip(Array.from({ length: 300 }, (_, i) => 500 - 2 * i));
    for (const span of [
      255,
      256,
      65535,
      65536,
      Number.MAX_SAFE_INTEGER,
    ]) {
      roundTrip(Array.from({ length: 100 }, (_, i) => i % 2 ? span : 0));
    }
    roundTrip(Array.from({ length: 2048 }, (_, i) => (i % 257) / 7));
    roundTrip(Array.from({ length: 100 }, () => JSON.parse('{"__proto__":123,"constructor":true}')));
    roundTrip([
      false,
      true,
      '',
      {},
      [],
      null,
      0,
      '\uD800',
    ]);
  });

  it('小文件、收益太低的重复数据和无法无损还原的数字沿用原生加载', () => {
    assert.equal(optimizeJson('[1, 2]'), undefined);
    assert.equal(optimizeJson(JSON.stringify(Array(50000).fill(true))), undefined);
    const numbers = Array.from({ length: 20000 }, (_, i) => i).join(',');
    assert.equal(optimizeJson('[-0,' + numbers + ']'), undefined);
    assert.equal(optimizeJson('[' + numbers + ',]'), undefined);
  });
});

describe('浏览器 JSON 构建', function () {
  this.timeout(15000);
  let root: string;
  const rows = Array.from({ length: 6000 }, (_, index) => ({
    index,
    title: '测试书目' + (index % 113),
    ratings: [index, (index * 3) % 159],
    ...(index % 2 ? { selected: true } : {}),
  }));
  const data = { version: 1, rows, meta: { caption: '书单' } };

  before(async () => {
    root = await mkdtemp(join(tmpdir(), 'blog-json-'));
    await writeFile(join(root, 'data.json'), JSON.stringify(data));
    await writeFile(join(root, 'rows.json'), JSON.stringify(rows));
  });
  after(async () => {
    await rm(root, { recursive: true, force: true });
  });

  async function bundle(contents: string, mode: 'development' | 'production' = 'production') {
    const builder = new Builder({
      root,
      logLevel: 'Silence',
      typeCheck: false,
      mode,
    });
    const bundler = new Bundler(builder);
    Resolver().apply(builder);
    JsonOptimizer().apply(builder);
    builder.hooks.bundler.call(bundler);
    try {
      const result = await build({
        stdin: { contents, resolveDir: root },
        bundle: true,
        platform: 'browser',
        write: false,
        minify: true,
        plugins: [BridgePlugin(bundler, builder)],
        logLevel: 'silent',
      });
      assert.equal(result.outputFiles.length, 1);
      const code = result.outputFiles[0].text;
      const scope = { atob, TextDecoder, result: undefined };
      runInNewContext(code, scope);
      return { code, value: JSON.stringify(scope.result) };
    }
    finally {
      await bundler.dispose();
      await builder.stop();
    }
  }

  it('生产包同步还原，默认、具名和 require 共用相同对象，开发包保留原始 JSON', async () => {
    const entry = `
      import data, { rows, meta } from './data.json';
      if (data.rows !== rows || data.meta !== meta || require('./data.json') !== data) {
        throw new Error("引用发生变化");
      }
      globalThis.result = data;
    `;
    const production = await bundle(entry);
    const development = await bundle(entry, 'development');
    assert.equal(production.value, JSON.stringify(data));
    assert.equal(production.value, development.value);
    assert.match(production.code, /fromBase64/);
    assert.doesNotMatch(development.code, /fromBase64/);
    assert.ok(gzipSync(production.code).length < gzipSync(development.code).length);
  });

  it('只引用元数据时不打包数据列或解码器', async () => {
    const result = await bundle('import { version } from \'./data.json\'; globalThis.result = version;');
    assert.equal(result.value, '1');
    assert.ok(result.code.length < 200, String(result.code.length) + ' ' + result.code.slice(0, 220));
  });

  it('支持顶层数组', async () => {
    const result = await bundle('import rows from \'./rows.json\'; globalThis.result = rows;');
    assert.equal(result.value, JSON.stringify(rows));
    assert.match(result.code, /fromBase64/);
  });
});
