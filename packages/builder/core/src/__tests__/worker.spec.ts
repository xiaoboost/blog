import { rejects } from 'node:assert/strict';
import { join } from 'path';
import { expect, describe, it } from '@blog/test-toolkit';
import { WorkerController } from '../utils/worker';

const fixturesDir = join(__dirname, 'fixtures');

describe('WorkerController', () => {
  it('直接加载 TS Worker 并转换参数属性', async () => {
    const worker = new WorkerController(join(fixturesDir, 'echo-worker.ts'));
    try {
      const result = await worker.send({ msg: 'typescript' });
      expect(result).deep.eq({ msg: 'typescript' });
    }
    finally {
      await worker.worker.terminate();
    }
  });

  it('并发请求分别返回对应结果，一个请求报错不影响其他请求', async () => {
    const worker = new WorkerController(join(fixturesDir, 'error-worker.js'));
    try {
      const [first, , last] = await Promise.all([
        worker.send({ msg: 'first' }),
        rejects(worker.send('throw'), /worker error/),
        worker.send('last'),
      ]);
      expect(first).deep.eq({ msg: 'first' });
      expect(last).eq('last');
    }
    finally {
      await worker.worker.terminate();
    }
  });
});
