import { dirname } from 'path';
import { onBuild } from '@blog/context/runtime';
import ListTitleFontFile from '@blog/styles/fonts/SourceHanSerif/SourceHanSerifSC-Bold.otf?raw';
import ListItemTitleFontFile from '@blog/styles/fonts/SourceHanSerif/SourceHanSerifSC-SemiBold.otf?raw';
import type { BuildContext } from '@blog/types';
import SiteTitleFontFile from './assets/fonts/dancing/dancing.ttf?raw';
import NotFoundTitleFontFile from './assets/fonts/KNMaiyuan/KNMaiyuan-Regular.ttf?raw';
import latoRegular from './assets/fonts/Lato/Lato-Regular.woff2';
import ArchiveYearFontFile from './assets/fonts/Lora/Lora-Regular.ttf?raw';
import {
  SiteTitleFontFamily,
  ListTitleFontFamily,
  ListTitleFontWeight,
  ListItemTitleFontFamily,
  ListItemTitleFontWeight,
  ArchiveYearFontFamily,
  ArchiveYearFontWeight,
  NotFoundTitleFontFamily,
  NotFoundTitleFontWeight,
} from './constant/font';

onBuild((runtime) => {
  // 注册共享字体
  runtime.hooks.afterReady.tap('layout:shared-fonts', ({ site }: BuildContext) => {
    site.addPreload({
      href: latoRegular,
      as: 'font',
      type: 'font/woff2',
      crossOrigin: 'anonymous',
    });
    site.ensureFontBucket(SiteTitleFontFamily, SiteTitleFontFile);
    site.ensureFontBucket(
      ListTitleFontFamily,
      ListTitleFontFile,
      { fontWeight: ListTitleFontWeight },
    );
  });

  // 注册页面字体
  runtime.hooks.afterReady.tap('layout:page-fonts', ({ pages }: BuildContext) => {
    for (const page of pages) {
      if (page.type === 'post') {
        continue;
      }

      if (page.type === 'not-found') {
        page.ensureFontBucket(
          NotFoundTitleFontFamily,
          NotFoundTitleFontFile,
          { fontWeight: NotFoundTitleFontWeight },
        );
        continue;
      }

      page.ensureFontBucket(
        ListItemTitleFontFamily,
        ListItemTitleFontFile,
        { fontWeight: ListItemTitleFontWeight },
      );

      if (page.type === 'year-list') {
        page.ensureFontBucket(
          ArchiveYearFontFamily,
          ArchiveYearFontFile,
          { fontWeight: ArchiveYearFontWeight },
        );
      }
    }
  });

  // 构建 + 产出
  runtime.hooks.beforeBuild.tapPromise('layout:fonts-build', async ({ site, pagesToRender: pages, rename }: BuildContext) => {
    // 全局字体
    await site.buildFonts({
      scope: '/',
      cssFileName: 'layout-fonts',
      format: rename,
    });

    // 每个页面字体
    await Promise.all(
      pages
        .filter((page) => page.type !== 'post')
        .map((page) => page.buildFonts({
          scope: dirname(page.outputPath),
          cssFileName: 'content-fonts',
          cssMode: 'font-face',
          cssOutput: 'inline',
          format: rename,
        })),
    );
  });
});
