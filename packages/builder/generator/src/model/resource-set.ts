import { Builder, getAccessor } from '@blog/context/runtime';
import { FontBucket, normalize } from '@blog/node';
import type {
  AssetData,
  LinkAssetData,
  IFontBucket,
  IFontBucketConfig,
  IResourceSet,
  PreloadAssetData,
  ScriptAssetData,
  StyleAssetData,
  IBuildFontsOptions,
} from '@blog/types';

// 每轮构建加载一次模块，所有 Site 和 Page 共享本轮字体请求。
const fontCache = FontBucket.createCache(getAccessor);

export abstract class ResourceSet implements IResourceSet {
  #links = new Map<string, LinkAssetData>();
  #styles: StyleAssetData[] = [];
  #scripts: ScriptAssetData[] = [];
  #preScripts: ScriptAssetData[] = [];
  #preloads: PreloadAssetData[] = [];
  #assets = new Map<string, AssetData>();
  #fontBuckets = new Map<string, FontBucket>();

  addLink(link: LinkAssetData): void {
    const key = JSON.stringify([link.rel, link.href, link.type]);
    this.#links.set(key, { ...link });
  }

  getLinks(): LinkAssetData[] {
    return [...this.#links.values()].map((link) => ({ ...link }));
  }

  addStyle(style: StyleAssetData): void {
    const exists = this.#styles.some((item) => (
      style.inline
        ? item.inline && item.css === style.css && item.media === style.media
        : item.href === style.href
    ));

    if (!exists) {
      this.#styles.push({ ...style });
    }
  }

  getStyles(): StyleAssetData[] {
    return this.#styles.map((style) => ({ ...style }));
  }

  addScript(script: ScriptAssetData): void {
    if (!this.#scripts.some(({ src }) => src === script.src)) {
      this.#scripts.push(script);
    }
  }

  getScripts(): ScriptAssetData[] {
    return this.#scripts.slice();
  }

  addPreScript(script: ScriptAssetData): void {
    if (!this.#preScripts.some(({ src }) => src === script.src)) {
      this.#preScripts.push(script);
    }
  }

  getPreScripts(): ScriptAssetData[] {
    return this.#preScripts.slice();
  }

  addPreload(preload: PreloadAssetData): void {
    this.#preloads.push(preload);
  }

  getPreloads(): PreloadAssetData[] {
    return this.#preloads.slice();
  }

  ensureFontBucket(
    family: string,
    source: string | Buffer,
    options?: IFontBucketConfig,
  ): IFontBucket {
    let bucket = this.#fontBuckets.get(family);

    if (!bucket) {
      const input = typeof source === 'string' ? { fontSource: source } : { fontContent: source };
      bucket = new FontBucket({ ...options, ...input, fontFamily: family }, fontCache);
      this.#fontBuckets.set(family, bucket);
    }

    return bucket as IFontBucket;
  }

  getFontBucket(family: string): IFontBucket {
    const bucket = this.#fontBuckets.get(family);

    if (!bucket) {
      throw new Error(`FontBucket "${family}" 未注册`);
    }

    return bucket as IFontBucket;
  }

  getFontBuckets(): ReadonlyMap<string, IFontBucket> {
    return this.#fontBuckets as ReadonlyMap<string, IFontBucket>;
  }

  addAsset(asset: AssetData): void {
    const path = normalize(asset.path);
    this.#assets.set(path, { ...asset, path });
  }

  getAssets(): AssetData[] {
    return [...this.#assets.values()];
  }

  async buildFonts({
    scope = '/',
    cssFileName = 'font',
    cssMode = 'font-face',
    cssOutput,
    format,
    families,
  }: IBuildFontsOptions): Promise<void> {
    let entries: [string, FontBucket][];

    if (families) {
      for (const name of families) {
        this.getFontBucket(name);
      }
      entries = families
        .map((name) => [name, this.#fontBuckets.get(name)!] as [string, FontBucket])
        .filter(([, b]) => !b.isEmpty && !b.isBuilt);
    }
    else {
      entries = [...this.#fontBuckets.entries()]
        .filter(([, b]) => !b.isEmpty && !b.isBuilt);
    }

    if (entries.length === 0) {
      return;
    }

    // 构建字体桶
    await Promise.all(entries.map(([, b]) => b.build({ format, cssFileName, scope })));

    // 合并 CSS
    const css = entries
      .map(([, b]) => (
        cssMode === 'full'
          ? b.getCss().content
          : b.getFontFaceCss()
      ))
      .join('');

    // 保留样式在页面中的原始位置。热更新通过替换 link 刷新样式。
    if (cssOutput === 'inline' && process.env.NODE_ENV === 'production' && !Builder.options.hmr) {
      this.addStyle({ inline: true, css });
    }
    else {
      const content = Buffer.from(css);
      const path = normalize(scope, format({ path: `${cssFileName}.css`, content }));
      this.addStyle({ href: path });
      this.addAsset({ path, content });
    }

    // 字体文件（路径已含 scope）
    for (const [, b] of entries) {
      const fontAsset = b.getFont();
      this.addAsset(fontAsset);
      this.addPreload({
        href: fontAsset.path,
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      });
    }
  }
}
