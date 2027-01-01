import {
  callHook,
  waitReady,
  Builder,
} from '@blog/context/runtime';
import posts from '@blog/posts';
import type { BuildContext, RunnerCb } from '@blog/types';
import {
  site as siteConfig,
  archivePath,
  tagPath,
  aboutPath,
  publicPath,
} from './constant';
import { fontCache } from './font-cache';
import { Site } from './model/site';
import { createPages } from './pages';
import { renderPages } from './render';

const main: RunnerCb = async (assets) => {
  const endPrepare = Builder.startMeasure('generator.prepare');
  await waitReady;
  await callHook('beforeStart');

  const site = new Site({
    title: siteConfig.title,
    origin: siteConfig.origin,
    author: siteConfig.author,
    authorUrl: siteConfig.github,
    description: siteConfig.description,
    publicPath,
    aboutPath,
    tagPath,
    archivePath,
  });
  const pages = createPages(site, posts);

  await callHook(
    'afterPostDataReady',
    posts.map(({ data }) => data),
  );

  const ctx: BuildContext = {
    pages,
    pagesToRender: pages,
    site,
    rename: (asset) => Builder.renameAsset(asset) ?? asset.path,
    logger: Builder.logger,
  };

  await callHook('afterReady', ctx);
  ctx.pagesToRender = await callHook('selectRenderPages', ctx.pages.slice(), ctx);
  endPrepare();

  const endPreRender = Builder.startMeasure('generator.preRender');
  const preAssets = await renderPages(ctx, {
    isPreBuild: true,
    dev: Builder.options.hmr,
  });
  endPreRender();

  const endBeforeBuild = Builder.startMeasure('generator.beforeBuild');
  await callHook('beforeBuild', ctx);
  endBeforeBuild();

  const endRender = Builder.startMeasure('generator.render');
  const htmlAssets = await renderPages(ctx, {
    isPreBuild: false,
    dev: Builder.options.hmr,
  });

  const staticAssets = assets.concat(preAssets).concat(htmlAssets);
  const allProcessed = await callHook('processAssets', staticAssets);

  // 复用页面的资源已补齐，保留这些页面仍在使用的字体子集。
  fontCache.retainSubsets(allProcessed);
  await callHook('afterBuild', allProcessed.slice());
  endRender();

  return allProcessed;
};

export default main;
