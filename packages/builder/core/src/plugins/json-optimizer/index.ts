import { statSync } from 'node:fs';
import { dirname } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { gzipSync } from 'node:zlib';
import type { BuilderPlugin } from '@blog/types';
import { encode } from './encode';
import { decode } from './runtime';

const pluginName = 'json-optimizer';
const requireNamespace = 'json-optimizer-require';
const runtime = require.resolve('./runtime');
const minBytes = 64 * 1024;

// 为整包共用的解码器留出余量，小收益不值得增加浏览器的初始化开销。
const minSavings = 8 * 1024;

function optimizeArray(values: unknown[]) {
  const source = JSON.stringify(values);
  const size = Buffer.byteLength(source);

  if (size < minBytes) {
    return;
  }

  const { layout, base64 } = encode(values);
  const expression = `/* @__PURE__ */decode(${JSON.stringify(layout)},"${base64}")`;

  if (Buffer.byteLength(expression) >= size) {
    return;
  }

  const before = gzipSync(source).length;
  const after = gzipSync(expression).length;

  if (before - after < Math.max(minSavings, before * 0.1)) {
    return;
  }

  // 任何无法无损表示的值（例如 -0）都回退给原生 JSON loader。
  const restored = decode(layout, base64);

  if (!isDeepStrictEqual(values, restored) || JSON.stringify(restored) !== source) {
    return;
  }

  return expression;
}

/** 按顶层字段分别导出，保留默认导入和具名导入的引用关系，允许 esbuild 删除未用字段。 */
export function optimizeJson(source: string): string | undefined {
  if (Buffer.byteLength(source) < minBytes) {
    return;
  }

  let data: unknown;
  try {
    data = JSON.parse(source);
  }
  catch {
    // 保留 esbuild 自己的文件名、行列号和语法诊断。
    return;
  }

  if (!data || typeof data !== 'object') {
    return;
  }

  const header = `import { decode } from ${JSON.stringify(runtime)};`;

  if (Array.isArray(data)) {
    const packed = optimizeArray(data);

    if (packed) {
      return `${header}\nexport default ${packed};`;
    }

    return;
  }

  const entries = Object.entries(data);
  const packed = new Map<string, string>();
  for (const [key, value] of entries) {
    if (Array.isArray(value)) {
      const expression = optimizeArray(value);

      if (expression) {
        packed.set(key, expression);
      }
    }
  }

  if (!packed.size) {
    return;
  }

  const fields: string[] = [];
  const named: string[] = [];
  const properties: string[] = [];
  for (const [key, value] of entries) {
    let expression = packed.get(key);

    if (!expression) {
      const json = JSON.stringify(value);

      if (!isDeepStrictEqual(value, JSON.parse(json))) {
        return;
      }

      // 对象字面量中的 __proto__ 会改变原型，保留 JSON.parse 的普通属性语义。
      expression = json.includes('"__proto__":')
        ? `/* @__PURE__ */JSON.parse(${JSON.stringify(json)})`
        : json;
    }

    const name = `v${fields.length}`;
    const quoted = JSON.stringify(key);
    fields.push(`const ${name} = ${expression};`);

    if (key !== 'default') {
      named.push(`${name} as ${quoted}`);
    }

    properties.push(`[${quoted}]:${name}`);
  }

  return [
    header,
    ...fields,
    `export { ${named.join(',')} };`,
    `export default {${properties.join(',')}};`,
  ].join('\n');
}

export const JsonOptimizer = (): BuilderPlugin => ({
  name: pluginName,
  apply(builder) {
    if (builder.options.mode !== 'production') {
      return;
    }

    builder.hooks.bundler.tap(pluginName, (bundler) => {
      bundler.hooks.resolveResult.tap(pluginName, (result, args) => {
        // 自定义 resolver 不会自动转交 package.json 中的 sideEffects 标记。
        if (args.path === runtime) {
          result.sideEffects = false;
        }

        // require(JSON) 直接返回数据。与 ESM 共用原模块，避免同一份 JSON 解码两次。
        if (args.kind === 'require-call' && result.namespace === 'file'
          && !result.external && !result.suffix && result.path?.endsWith('.json')
          && (statSync(result.path, { throwIfNoEntry: false })?.size ?? 0) >= minBytes) {
          result.namespace = requireNamespace;
        }
      });
      bundler.hooks.load.tap(pluginName, (args) => {
        if (args.namespace !== requireNamespace) {
          return;
        }

        return {
          contents: `import data from ${JSON.stringify(args.path)}; module.exports = data;`,
          loader: 'js',
          resolveDir: dirname(args.path),
        };
      });
      bundler.hooks.transform.tap(pluginName, (input, ctx) => {
        const { id } = input.module;

        if (input.format !== 'json' || id.namespace !== 'file' || id.suffix) {
          return input;
        }

        const code = optimizeJson(input.code);
        return code ? ctx.update(input, { code, format: 'js', map: null }) : input;
      });
    });
  },
});
