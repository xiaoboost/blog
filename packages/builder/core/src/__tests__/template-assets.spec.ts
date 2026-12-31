import { defineResources, mergeResources, withScriptOptions } from '@blog/context/runtime';
import { describe, expect, it } from '@blog/test-toolkit';
import type { StyleAssetData, TemplateAsset } from '@blog/types';

describe('模板资源引用', () => {
  it('通用 link 保留完整地址，按 rel、href、type 去重且不会被归为样式', () => {
    const href = 'https://example.com/rss.xml?lang=zh&limit=20';
    const site = defineResources([
      {
        rel: 'alternate',
        href,
        type: 'application/rss+xml',
        title: '全站',
      },
      { href, as: 'fetch' },
      { href },
    ]);
    const page = defineResources([
      {
        rel: 'alternate',
        href,
        type: 'application/rss+xml',
        title: '页面',
      },
      { rel: 'alternate', href, type: 'application/atom+xml' },
      { rel: 'help', href },
    ]);
    const merged = mergeResources(site, page, page);
    expect(merged.getLinks()).deep.eq([
      {
        rel: 'alternate',
        href,
        type: 'application/rss+xml',
        title: '页面',
      },
      { rel: 'alternate', href, type: 'application/atom+xml' },
      { rel: 'help', href },
    ]);
    expect(merged.getStyles()).deep.eq([{ href }]);
    expect(merged.getPreloadAssets()).deep.eq([{ href, as: 'fetch' }]);
    merged.getLinks()[0].title = '外部修改';
    expect(merged.getLinks()[0].title).eq('页面');
    expect(site.getLinks()[0].title).eq('全站');
  });

  it('兼容混合路径数组，自动分类且不丢失图片和字体引用', () => {
    const paths = [
      '/layout.js',
      '/layout.css',
      '/font.woff2',
      '/image.png',
      '/layout.js',
    ];
    const resources = defineResources(paths);
    expect(resources.getScripts()).deep.eq([{ src: '/layout.js' }]);
    expect(resources.getStyles()).deep.eq([{ href: '/layout.css' }]);
    expect(resources.getPreScripts()).deep.eq([]);
    expect(resources.getAssetNames()).deep.eq(paths.slice(0, -1));
    expect(defineResources().getAssetNames()).deep.eq([]);
  });

  it('显式配置覆盖普通引用，合并后 head 脚本不回到 body，预加载不会变成样式标签', () => {
    const base = defineResources(['/shared.js', '/shared.css']);
    const configured = defineResources([
      {
        src: '/shared.js',
        position: 'head',
        defer: true,
        crossOrigin: 'anonymous',
      },
      { href: '/shared.css', media: 'print' },
      { href: '/later.css', as: 'style' },
      { href: '/font.woff2', as: 'font', media: 'print' },
      { href: '/font.woff2', as: 'font', media: 'screen' },
    ]);
    const merged = mergeResources(base, configured, base, configured);
    expect(merged.getScripts()).deep.eq([]);
    expect(merged.getPreScripts()).deep.eq([{ src: '/shared.js', defer: true, crossOrigin: 'anonymous' }]);
    expect(merged.getStyles()).deep.eq([{ href: '/shared.css', media: 'print' }]);
    expect(merged.getPreloadAssets()).length(3);
    expect(merged.getAssetNames()).deep.eq([
      '/shared.js',
      '/shared.css',
      '/later.css',
      '/font.woff2',
    ]);
    expect(base.getScripts()).deep.eq([{ src: '/shared.js' }]);
  });

  it('内联样式按原顺序合并，不参与资源路径的枚举和替换', () => {
    const inline: StyleAssetData = {
      inline: true,
      css: '@font-face{font-family:title;src:url("/title.woff2")}',
    };
    const resources = mergeResources(
      defineResources(['/base.css', inline]),
      defineResources([
        inline,
        { inline: false, href: '/extra.css', media: 'print' },
        { ...inline, media: 'print' },
        { inline: true, css: '.title{font-family:title}' },
      ]),
    );
    resources.replaceAssetName('/extra.css', '/new.css');
    resources.replaceAssetName(inline.css, '/unused.css');
    expect(resources.getAssetNames()).deep.eq(['/base.css', '/new.css']);
    expect(resources.getStyles()).deep.eq([
      { href: '/base.css' },
      inline,
      { inline: false, href: '/new.css', media: 'print' },
      { ...inline, media: 'print' },
      { inline: true, css: '.title{font-family:title}' },
    ]);
  });

  it('成组配置只处理 JS，CSS、字体和图片仍按原来的方式收集', () => {
    const paths = [
      '/theme.js?version=1',
      '/theme.css',
      '/font.woff2',
      '/image.png',
    ];
    const resources = defineResources(withScriptOptions(paths, { position: 'head', type: 'module' }));
    expect(resources.getPreScripts()).deep.eq([{ src: paths[0], type: 'module' }]);
    expect(resources.getScripts()).deep.eq([]);
    expect(resources.getStyles()).deep.eq([{ href: paths[1] }]);
    expect(resources.getAssetNames()).deep.eq(paths);
  });

  it('替换路径保留标签配置并同步预加载，调用方修改快照不影响原引用', () => {
    const references: TemplateAsset[] = [
      { src: '/old.js', position: 'head', async: true },
      { href: '/old.js', as: 'script' },
    ];
    const resources = defineResources(references);
    (references[0] as { src: string }).src = '/outside.js';
    (resources.getAssetReferences()[0] as { src: string }).src = '/snapshot.js';
    resources.getPreScripts()[0].async = false;
    resources.replaceAssetName('/old.js', '/new.js');
    expect(resources.getPreScripts()).deep.eq([{ src: '/new.js', async: true }]);
    expect(resources.getPreloadAssets()).deep.eq([{ href: '/new.js', as: 'script' }]);
    resources.insertAssetNames('/first.css');
    resources.addAssetNames('/last.css');
    resources.addPreloadAssets({ href: '/font.woff2', as: 'font' });
    expect(resources.getAssetNames()).deep.eq([
      '/first.css',
      '/new.js',
      '/last.css',
      '/font.woff2',
    ]);
  });
});
