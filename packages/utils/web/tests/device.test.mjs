import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { isDesktop, isMobile, isTablet } from '../src/device.ts';

// 滚动条只在桌面端启用。用相同的 Mac UA 区分触摸设备和普通电脑。
const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)';
const cases = [
  ['Mac', mac, 'MacIntel', 0, 'desktop'],
  ['iPadOS 桌面模式', mac, 'MacIntel', 5, 'tablet'],
  ['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 'iPhone', 5, 'phone'],
  ['Android 手机', 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile', '', 5, 'phone'],
  ['Android 平板', 'Mozilla/5.0 (Linux; Android 14; Tablet)', '', 5, 'tablet'],
  ['触屏 Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; Touch)', 'Win32', 10, 'tablet'],
  ['混合 UA', 'Mozilla/5.0 (Windows Phone; Android; iPhone) Mobile', 'Win32', 5, 'phone'],
  ['未知设备', '', '', 0, 'desktop'],
];

for (const [name, userAgent, platform, maxTouchPoints, kind] of cases) {
  test(name, (t) => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { userAgent, platform, maxTouchPoints },
    });
    t.after(() => {
      if (descriptor) Object.defineProperty(globalThis, 'navigator', descriptor);
      else delete globalThis.navigator;
    });
    assert.equal(isDesktop(), kind === 'desktop');
    assert.equal(isMobile(), kind === 'phone');
    assert.equal(isTablet(), kind === 'tablet');
  });
}

test('import does not access browser globals', () => {
  const result = spawnSync(process.execPath, [
    '-e', `
    for (const name of ['navigator', 'window', 'document', 'screen']) {
      Object.defineProperty(globalThis, name, {
        configurable: true,
        get() { throw new Error('Unexpected access: ' + name); },
      });
    }
    require(process.argv[1]);
  `, fileURLToPath(new URL('../src/device.ts', import.meta.url)),
  ], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});
