import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, describe, it } from '@blog/test-toolkit';
import { Builder } from '../builder';
import { CacheController } from '../plugins/cache';

describe('CacheController', () => {
  it('不同缓存可以使用同一文件名，未写入时不会读到其他缓存', async () => {
    const root = await mkdtemp(join(tmpdir(), 'blog-cache-test-'));
    const builder = new Builder({ root, logLevel: 'Silence', typeCheck: false });
    try {
      CacheController().apply(builder);
      const a = builder.getCacheAccessor('a');
      const b = builder.getCacheAccessor('b');
      await a.write('key', Buffer.from('first'));
      expect(await b.read('key')).undefined;
      await b.write('key', Buffer.from('second'));
      expect((await a.read('key'))?.toString()).eq('first');
    }
    finally {
      await builder.stop();
      await rm(root, { recursive: true, force: true });
    }
  });
});
