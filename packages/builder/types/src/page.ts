import type {
  AssetData,
  LinkAssetData,
  PreloadAssetData,
  ScriptAssetData,
  StyleAssetData,
} from './asset';
import type { BrowserConfig } from './browser-config';
import type { IFontBucket, IFontBucketConfig, IBuildFontsOptions } from './font';
import type { PostExportData, PostExportDataWithComponent } from './post';

/** 页面类型 */
export type PageType =
  | 'post'
  | 'not-found'
  | 'index'
  | 'tag-list'
  | 'tag-post-list'
  | 'year-list'
  | 'year-post-list';

// ── 页面数据映射 ──

/** 列表项数据 */
export interface PageItemData {
  title: string;
  subTitle: string;
  url: string;
}

/** 列表页通用数据 */
export interface PageListBase {
  index: number;
  count: number;
  older?: string;
  newer?: string;
}

/** 一页归档中某一年的文章；同一年可以跨页。 */
export interface ArchiveYearGroup {
  year: string;
  posts: PostExportData[];
  total: number;
  continued: boolean;
}

/** 各页面类型对应的 data 类型 */
export interface PageDataMap {
  'not-found': Record<string, never>;
  'post': {
    post: PostExportDataWithComponent;
  };
  'index': PageListBase & {
    posts: PostExportData[];
  };
  'tag-list': PageListBase & {
    listTitle: string;
    items: PageItemData[];
  };
  'tag-post-list': PageListBase & {
    listTitle: string;
    posts: PostExportData[];
  };
  'year-list': PageListBase & {
    listTitle: string;
    groups: ArchiveYearGroup[];
    yearRange: string;
  };
  'year-post-list': PageListBase & {
    year: string;
    listTitle: string;
    posts: PostExportData[];
  };
}

// ── 资源集 ──

/** 资源集接口 — Page 和 Site 共享的资源管理能力 */
export interface IResourceSet {
  /** 添加通用 link 声明 */
  addLink(link: LinkAssetData): void;
  /** 获取所有通用 link 声明 */
  getLinks(): LinkAssetData[];

  /** 外链样式按 href 去重，内联样式按 CSS 内容和媒体条件去重 */
  addStyle(style: StyleAssetData): void;
  /** 按声明顺序获取外链和内联样式 */
  getStyles(): StyleAssetData[];

  /** 添加 body 末尾的脚本资源引用及标签配置，按 src 去重 */
  addScript(script: ScriptAssetData): void;
  /** 获取所有脚本资源引用 */
  getScripts(): ScriptAssetData[];

  /** 添加 head 脚本资源引用，按 src 去重 */
  addPreScript(script: ScriptAssetData): void;
  /** 获取所有 head 脚本资源引用 */
  getPreScripts(): ScriptAssetData[];

  /** 添加预加载声明 */
  addPreload(preload: PreloadAssetData): void;
  /** 获取所有预加载声明 */
  getPreloads(): PreloadAssetData[];

  /** 获取或创建字体桶 */
  ensureFontBucket(
    family: string,
    source: string | Buffer,
    options?: IFontBucketConfig,
  ): IFontBucket;
  /** 获取已有的字体桶 */
  getFontBucket(family: string): IFontBucket;
  /** 获取所有字体桶 */
  getFontBuckets(): ReadonlyMap<string, IFontBucket>;
  /**
   * 构建字体并产出资源
   *   - 构建所有未构建的字体桶，并合并 CSS
   *   - 登记内联或外链样式，产出字体文件及 preload 声明
   */
  buildFonts(opts: IBuildFontsOptions): Promise<void>;

  /** 添加附属产物（字体文件、CSS 文件等） */
  addAsset(asset: AssetData): void;
  /** 获取所有附属产物 */
  getAssets(): AssetData[];
}

// ── Page ──

/**
 * 正在构建的页面。
 * type 与 data 组成联合类型，判断 type 后即可得到对应的 data。
 */
export type IPage<T extends PageType = PageType> = {
  [P in T]: IResourceSet & {
    readonly type: P;
    readonly data: PageDataMap[P];
    readonly render: (props: IRenderContext<P>) => string;

    /** 页面 url 路径 */
    readonly pathname: string;
    /** 最终 HTML 文件路径 */
    readonly outputPath: string;
    /** 页面标题 */
    readonly title: string;
    /** 页面代码 */
    html: string;

    /** 添加页面配置 */
    addBrowserConfig(config: BrowserConfig): void;
    /** 获取页面配置 */
    getBrowserConfig(): BrowserConfig;
    /** 产出最终的页面静态资源 */
    toAsset(): AssetData;
  };
}[T];

// ── Site ──

/** Site 实例 — 表示全站共享的构建上下文 */
export interface ISite extends IResourceSet {
  readonly title: string;
  readonly origin: string;
  readonly publicPath: string;
  readonly author?: string;
  readonly authorUrl?: string;
  readonly description?: string;
  readonly aboutPath: string;
  readonly tagPath: string;
  readonly archivePath: string;
}

// ── Hook 上下文 ──

/**
 * 构建上下文
 *
 * @description 传入 hook 的统一参数
 */
export interface BuildContext {
  /** 全站页面，供列表和全站插件使用 */
  pages: IPage[];
  /** 本轮参与两次渲染和页面资源构建的页面 */
  pagesToRender: IPage[];
  site: ISite;
  logger: Pick<Console, 'info' | 'debug' | 'error'>;
  rename: (asset: AssetData) => string;
}

/** 带当前页面的构建上下文 */
export interface BuildContextWithPage extends BuildContext {
  page: IPage;
}

// ── Render ──

/** 渲染上下文 */
export interface IRenderContext<T extends PageType = PageType> {
  page: IPage<T>;
  site: ISite;
  dev: boolean;
  isPreBuild: boolean;
}
