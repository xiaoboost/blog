import { decompress } from 'fzstd';

/** 各列的数据按描述的顺序连续写入，字节数或元素个数决定下一列从哪里开始。 */
export type Column =
  | ['json', bytes: number]
  | ['sequence', count: number, start: number, step: number]
  | ['integers', count: number, min: number, width: 1 | 2]
  | ['dictionary', entries: Column, indices: Column]
  | ['lists', lengths: Column, items: Column]
  | ['records', order: Column, shapes: string[][], fields: [string, Column][]];

function fromBase64(text: string) {
  if (Uint8Array.fromBase64) {
    return Uint8Array.fromBase64(text);
  }

  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** 构建时校验和浏览器同步加载使用同一份解码逻辑。 */
export function decode(layout: Column, base64: string): unknown[] {
  const bytes = decompress(fromBase64(base64));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = new TextDecoder();
  let offset = 0;

  function read(column: Column): unknown[] {
    switch (column[0]) {
      case 'json': {
        const start = offset;
        offset += column[1];
        return JSON.parse(text.decode(bytes.subarray(start, offset)));
      }
      case 'sequence': {
        const [
          , count,
          start,
          step,
        ] = column;
        return Array.from({ length: count }, (_, i) => start + step * i);
      }
      case 'integers': {
        const [
          , count,
          min,
          width,
        ] = column;
        const values = new Array<number>(count);
        for (let i = 0; i < count; i++) {
          values[i] = min + (width === 1 ? bytes[offset] : view.getUint16(offset, true));
          offset += width;
        }
        return values;
      }
      case 'dictionary': {
        const entries = read(column[1]);
        return (read(column[2]) as number[]).map((i) => entries[i]);
      }
      case 'lists': {
        const lengths = read(column[1]) as number[];
        const items = read(column[2]);
        let start = 0;
        return lengths.map((length) => {
          const list = items.slice(start, start + length);
          start += length;
          return list;
        });
      }
      case 'records': {
        const order = read(column[1]) as number[];
        const fields = new Map<string, { key: string; values: unknown[]; next: number }>();
        for (const [key, data] of column[3]) {
          fields.set(key, { key, values: read(data), next: 0 });
        }
        const shapes = column[2].map((keys) => keys.map((key) => fields.get(key)!));

        return order.map((id) => {
          const row: Record<string, unknown> = {};
          for (const field of shapes[id]) {
            row[field.key] = field.values[field.next++];
          }
          return row;
        });
      }
    }
  }

  return read(layout);
}
