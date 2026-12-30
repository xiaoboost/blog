import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, it } from 'mocha';

describe('服务端 React', function () {
  this.timeout(10000);

  // 每个命令独立启动，避免前一次 require 的 React 影响下一次测试。
  for (const [command, production] of [
    ['watch', true],
    ['watch:debug', false],
    ['build', true],
    ['build:debug', true],
  ] as const) {
    it(`${command} 使用${production ? '生产' : '开发'}版 React，并保留原有构建环境`, () => {
      const child = spawnSync(process.execPath, [
        '--import',
        pathToFileURL(require.resolve('tsx')).href,
        resolve(__dirname, 'fixtures/server-react-probe.cjs'),
        command,
        String(production),
      ], {
        cwd: resolve(__dirname, '../..'),
        env: {
          ...process.env,
          NODE_ENV: production ? 'development' : 'production',
          NODE_OPTIONS: '',
          NODE_PATH: '',
        },
        encoding: 'utf8',
        timeout: 8000,
      });

      assert.ifError(child.error);
      assert.equal(child.status, 0, child.stderr || child.stdout);
      assert.equal(child.stderr.includes('unique "key"'), !production, child.stderr);
    });
  }
});
