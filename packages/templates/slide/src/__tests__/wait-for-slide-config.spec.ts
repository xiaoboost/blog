import { rejects, strictEqual } from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { BrowserConfigGlobalKey, BrowserConfigReadyEvent } from '@blog/context/runtime';
import { describe, it } from '@blog/test-toolkit';
import type { SlideConfig } from '@blog/types';
import { afterEach, beforeEach } from 'mocha';
import { waitForSlideConfig } from '../player/wait-for-slide-config';

const browser = globalThis as typeof globalThis & { [BrowserConfigGlobalKey]?: unknown };
const keys = [
  BrowserConfigGlobalKey,
  'addEventListener',
  'removeEventListener',
  'document',
] as const;
const original = keys.map((key) => Object.getOwnPropertyDescriptor(browser, key));
const config: SlideConfig = {
  sections: [{ steps: [] }],
};
let events: EventTarget;
let hasConfigScript: boolean;

describe('等待 PPT 动画配置', () => {
  beforeEach(() => {
    events = new EventTarget();
    hasConfigScript = true;
    Object.defineProperties(browser, {
      [BrowserConfigGlobalKey]: { value: undefined, configurable: true, writable: true },
      addEventListener: { value: events.addEventListener.bind(events), configurable: true },
      removeEventListener: { value: events.removeEventListener.bind(events), configurable: true },
      document: {
        value: {
          getElementById: (id: string) => (
            id === BrowserConfigGlobalKey && hasConfigScript ? {} : null
          ),
        },
        configurable: true,
      },
    });
  });

  afterEach(() => {
    keys.forEach((key, i) => {
      const descriptor = original[i];

      if (descriptor) {
        Object.defineProperty(browser, key, descriptor);
      }
      else {
        Reflect.deleteProperty(browser, key);
      }
    });
  });

  it('数据先到时直接读取，无需再次发送事件', async () => {
    browser[BrowserConfigGlobalKey] = { slide: config };
    strictEqual(await waitForSlideConfig(new AbortController().signal), config);
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 0);
  });

  it('整页没有配置脚本时直接返回，不注册等待监听', async () => {
    hasConfigScript = false;
    const controller = new AbortController();
    strictEqual(await waitForSlideConfig(controller.signal, 5), undefined);
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 0);
    strictEqual(getEventListeners(controller.signal, 'abort').length, 0);
  });

  it('配置已到但没有 slide 时按静态 PPT 处理', async () => {
    browser[BrowserConfigGlobalKey] = { lazyScripts: { export: ['/export.js'] } };
    strictEqual(await waitForSlideConfig(new AbortController().signal), undefined);
  });

  it('异步配置到达后没有 slide 也正常结束等待', async () => {
    const controller = new AbortController();
    const pending = waitForSlideConfig(controller.signal);
    browser[BrowserConfigGlobalKey] = {};
    events.dispatchEvent(new Event(BrowserConfigReadyEvent));
    strictEqual(await pending, undefined);
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 0);
    strictEqual(getEventListeners(controller.signal, 'abort').length, 0);
  });

  it('播放器先启动时等通知，完成后移除配置与取消监听', async () => {
    const controller = new AbortController();
    const pending = waitForSlideConfig(controller.signal);
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 1);
    browser[BrowserConfigGlobalKey] = { slide: config };
    events.dispatchEvent(new Event(BrowserConfigReadyEvent));
    strictEqual(await pending, config);
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 0);
    strictEqual(getEventListeners(controller.signal, 'abort').length, 0);
  });

  it('等待超时后清理监听，下一次启动仍能读取后到的数据', async () => {
    const controller = new AbortController();
    await rejects(waitForSlideConfig(controller.signal, 5), /加载超时/);
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 0);
    strictEqual(getEventListeners(controller.signal, 'abort').length, 0);
    browser[BrowserConfigGlobalKey] = { slide: config };
    strictEqual(await waitForSlideConfig(new AbortController().signal), config);
  });

  it('取消旧实例不会影响新实例的等待', async () => {
    const old = new AbortController();
    const current = new AbortController();
    const aborted = rejects(waitForSlideConfig(old.signal), { name: 'AbortError' });
    const pending = waitForSlideConfig(current.signal);
    old.abort();
    await aborted;
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 1);
    strictEqual(getEventListeners(old.signal, 'abort').length, 0);
    browser[BrowserConfigGlobalKey] = { slide: config };
    events.dispatchEvent(new Event(BrowserConfigReadyEvent));
    strictEqual(await pending, config);
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 0);
  });

  it('已取消的启动即使已有配置也不继续，并保留取消原因', async () => {
    browser[BrowserConfigGlobalKey] = { slide: config };
    const controller = new AbortController();
    const reason = new Error('播放器已卸载');
    controller.abort(reason);
    await rejects(waitForSlideConfig(controller.signal), (error) => error === reason);
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 0);
  });

  it('已有配置的基本结构无效时拒绝启动', async () => {
    for (const invalid of [
      null,
      {},
      { sections: 'invalid' },
      { ...config, sections: [] },
      { ...config, sections: [null] },
      { sections: [{ title: 1, steps: [] }] },
      { sections: [{ chapter: true, steps: [] }] },
      { sections: [{ chapter: ' ', steps: [] }] },
      { ...config, sections: [{ steps: [null] }] },
    ]) {
      browser[BrowserConfigGlobalKey] = { slide: invalid };
      await rejects(waitForSlideConfig(new AbortController().signal), /配置无效/);
      strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 0);
    }
  });

  it('收到通知但没有有效数据时立即报错并清理监听', async () => {
    const controller = new AbortController();
    const invalid = rejects(waitForSlideConfig(controller.signal), /配置无效/);
    events.dispatchEvent(new Event(BrowserConfigReadyEvent));
    await invalid;
    strictEqual(getEventListeners(events, BrowserConfigReadyEvent).length, 0);
    strictEqual(getEventListeners(controller.signal, 'abort').length, 0);
  });
});
