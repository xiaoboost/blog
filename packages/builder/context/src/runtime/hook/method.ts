import type { RuntimeHooks } from '@blog/types';
import { hooks } from './store';

type HookArgs<T extends keyof RuntimeHooks> = Parameters<RuntimeHooks[T]['promise']>;
type HookResult<T extends keyof RuntimeHooks> = ReturnType<RuntimeHooks[T]['promise']>;

/** 调用钩子 */
export function callHook<T extends keyof RuntimeHooks>(
  name: T,
  ...args: HookArgs<T>
): HookResult<T> {
  return (hooks[name].promise as (...params: HookArgs<T>) => HookResult<T>)(...args);
}

/** 替换资源 */
export function replaceAsset(assets: string[], oldAsset: string, newAsset: string): void {
  const index = assets.indexOf(oldAsset);

  if (index !== -1) {
    assets[index] = newAsset;
  }
}

/** 插入资源 */
export function insertAsset(assets: string[], index: number, asset: string): void {
  assets.splice(index, 0, asset);
}
