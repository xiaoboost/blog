import { constants, zstdCompressSync } from 'node:zlib';
import type { Column } from './runtime';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 只给大数组分列。短列和混合内容仍是普通 JSON，字符串保留为 UTF-8。 */
export function encode(values: unknown[]) {
  const chunks: Buffer[] = [];

  function json(items: unknown[]): Column {
    const bytes = Buffer.from(JSON.stringify(items));
    chunks.push(bytes);
    return ['json', bytes.length];
  }

  function integers(items: number[]): Column {
    const start = items[0];
    const step = items[1] - start;

    if (items.every((v, i) => v === start + step * i)) {
      return [
        'sequence',
        items.length,
        start,
        step,
      ];
    }

    let min = start;
    let max = start;
    for (const value of items) {
      min = Math.min(min, value);
      max = Math.max(max, value);
    }

    if (max - min >= 65536) {
      return json(items);
    }

    const width = max - min < 256 ? 1 : 2;
    const bytes = Buffer.allocUnsafe(items.length * width);
    for (let i = 0; i < items.length; i++) {
      const value = items[i] - min;

      if (width === 1) {
        bytes[i] = value;
      }
      else {
        bytes.writeUInt16LE(value, i * width);
      }
    }
    chunks.push(bytes);
    return [
      'integers',
      items.length,
      min,
      width,
    ];
  }

  function records(items: Record<string, unknown>[]): Column {
    // 同一组键只记一次。每行保留自己的键顺序，缺失的字段不占位，也不会变成 null。
    const shapes = new Map<string, number>();
    const keysByShape: string[][] = [];
    const fields = new Map<string, unknown[]>();
    const order: number[] = [];
    for (const row of items) {
      const keys = Object.keys(row);
      const shape = JSON.stringify(keys);

      // 形状过多时不适合分列。特殊键由 JSON.parse 创建为普通自有属性。
      if (!shapes.has(shape)) {
        if (shapes.size >= 64 || keys.includes('__proto__')) {
          return json(items);
        }

        shapes.set(shape, shapes.size);
        keysByShape.push(keys);
      }

      order.push(shapes.get(shape)!);
      for (const key of keys) {
        if (!fields.has(key)) {
          fields.set(key, []);
        }

        fields.get(key)!.push(row[key]);
      }
    }
    return [
      'records',
      integers(order),
      keysByShape,
      Array.from(fields, ([key, data]) => [key, write(data)]),
    ];
  }

  function write(items: unknown[]): Column {
    if (items.length < 64) {
      return json(items);
    }

    if (items.every(isRecord)) {
      return records(items);
    }

    if (items.every(Array.isArray)) {
      return ['lists', integers(items.map((a) => a.length)), write(items.flat())];
    }

    if (items.every((v): v is number => Number.isSafeInteger(v))) {
      return integers(items);
    }

    // 字典只共享原始值，避免把相同内容的独立对象还原成同一个引用。
    if (items.every((v) => v === null || typeof v !== 'object')) {
      const entries = new Map<unknown, number>();
      for (const value of items) {
        if (!entries.has(value)) {
          entries.set(value, entries.size);
        }

        if (entries.size > items.length / 4 || entries.size > 65536) {
          return json(items);
        }
      }
      return ['dictionary', json([...entries.keys()]), integers(items.map((v) => entries.get(v)!))];
    }

    return json(items);
  }

  const layout = write(values);
  const compressed = zstdCompressSync(Buffer.concat(chunks), {
    params: { [constants.ZSTD_c_compressionLevel]: 19 },
  });
  return { layout, base64: compressed.toString('base64') };
}
