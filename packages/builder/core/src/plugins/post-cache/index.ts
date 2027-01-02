import { dirname, isAbsolute } from 'node:path';
import type {
  AssetData,
  BuilderPlugin,
  PostConfig,
  RunnerInstance,
} from '@blog/types';
import { findChangedPost, isInside, postSignature } from './selection';

const pluginName = 'post-cache';

interface CachedPost {
  signature: string;
  assets: AssetData[];
  config: PostConfig;
}

/** 缓存仅属于本次 watch，不跨轮保存页面实例或 React 组件。 */
export const PostCache = (): BuilderPlugin => ({
  name: pluginName,
  apply(builder) {
    const installed = new WeakSet<RunnerInstance>();
    const changes = new Set<string>();
    let committed = new Map<string, CachedPost>();
    let pending = new Map<string, CachedPost>();
    let target: string | undefined;
    let previous = new Set<AssetData>();
    let failed = false;

    builder.hooks.filesChange.tap(pluginName, (files) => {
      files.forEach((file) => changes.add(file));
    });

    builder.hooks.start.tap(pluginName, () => {
      target = failed ? undefined : findChangedPost(committed.keys(), changes);
      changes.clear();
      pending = new Map();

      // Runner 的输入包含上轮产物。移除旧的文章文件，再由本轮渲染或缓存补齐。
      const paths = new Set<string>();
      for (const post of committed.values()) {
        post.assets.forEach((asset) => paths.add(asset.path));
      }
      previous = new Set(builder.getAssets().filter((asset) => paths.has(asset.path)));
    });

    builder.hooks.bundler.tap(pluginName, (bundler) => {
      bundler.hooks.resolveResult.tap(pluginName, (result, args) => {
        // 有其他模块跨目录引用这篇文章的文件时，目录不能代表完整的影响范围。
        if (!target || args.namespace === 'posts-loader' || !result.path || !isAbsolute(result.path)) {
          return;
        }

        const dir = dirname(target);

        if (isInside(dir, result.path) && !isInside(dir, args.importer)) {
          target = undefined;
        }
      });
    });

    builder.hooks.runner.tap(pluginName, (runner) => {
      // 同一个 Runner 在 watch 中反复执行，注册一次即可进入每轮新的运行时。
      if (installed.has(runner)) {
        return;
      }

      installed.add(runner);

      runner.registerHook(({ hooks }) => {
        const reused: AssetData[] = [];
        hooks.selectRenderPages.tap(pluginName, (pages) => {
          for (const page of pages) {
            if (page.type !== 'post') {
              continue;
            }

            const { filePath } = page.data.post.data;
            const signature = postSignature(page);

            if (committed.get(filePath)?.signature !== signature) {
              target = undefined;
            }

            pending.set(filePath, { signature, assets: [], config: {} });
          }

          if (!target || pending.size !== committed.size) {
            return pages;
          }

          return pages.filter((page) => {
            if (page.type !== 'post') {
              return true;
            }

            const { filePath } = page.data.post.data;
            const cached = committed.get(filePath);

            if (filePath === target || !cached?.assets.length) {
              return true;
            }

            page.data.post.config = structuredClone(cached.config);
            pending.set(filePath, cached);
            reused.push(...cached.assets);
            return false;
          });
        });

        hooks.afterPageRender.tap(pluginName, ({ page }) => {
          if (page.type !== 'post') {
            return;
          }

          const cached = pending.get(page.data.post.data.filePath);

          if (cached) {
            cached.config = structuredClone(page.data.post.config);
            cached.assets = [page.toAsset(), ...page.getAssets()]
              .map(({ path, content }) => ({ path, content }));
          }
        });

        hooks.processAssets.tap({ name: pluginName, stage: -100 }, (assets) =>
          assets.filter((asset) => !previous.has(asset)).concat(reused),
        );
      });
    });

    builder.hooks.buildEnd.tap(pluginName, () => {
      // 失败后下一轮完整渲染，包含本轮未成功提交的改动。
      failed = builder.getErrors().length > 0;

      if (!failed) {
        committed = pending;
      }

      previous.clear();
    });

    builder.hooks.done.tap(pluginName, () => {
      committed.clear();
      pending.clear();
      changes.clear();
    });
  },
});
