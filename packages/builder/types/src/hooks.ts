import type { FSWatcher } from 'chokidar';
import type {
  OnResolveArgs,
  OnResolveResult,
  OnLoadResult,
  OnLoadArgs,
  BuildOptions,
} from 'esbuild';
import type {
  AsyncParallelHook,
  AsyncSeriesHook,
  AsyncSeriesBailHook,
  AsyncSeriesWaterfallHook,
  SyncWaterfallHook,
  SyncHook,
} from 'tapable';
import type { AssetData } from './asset';
import type {
  BuilderOptions,
  BuilderInstance,
  BundlerInstance,
  RunnerInstance,
} from './builder';
import type { ErrorData } from './error';
import type { BuildContext, BuildContextWithPage, IPage } from './page';
import type { PostBasicData, PostExportData } from './post';
import type { TransformState, TransformContext, SourceFormat } from './transform';

export type {
  OnResolveArgs,
  OnResolveResult,
  OnLoadResult,
  OnLoadArgs,
} from 'esbuild';

/** resolve 回调返回参数 */
export type OnResolveCallbackResult = OnResolveResult | null | undefined | void;

/** load 回调返回参数 */
export type OnLoadCallbackResult = ModuleLoadResult | null | undefined | void;

/** load 提供初始内容；source 仅供内部转换使用，不传给 esbuild */
export interface ModuleLoadResult extends OnLoadResult {
  source?: {
    sourcePath?: string;
    format?: SourceFormat;
  };
}

/** 钩子上下文数据 */
export interface BuilderHookContext {
  /** 打包器 */
  bundler: BundlerInstance;
  /** 运行器 */
  runner: RunnerInstance;
  /** 监听器 */
  watcher?: FSWatcher;
}

/** 构造器钩子 */
export interface BuilderHooks {
  /**
   * 初始化
   *   - 构建开始之前
   */
  initialization: SyncHook<[Required<BuilderOptions>]>;
  /**
   * 初始化之后
   *   - watch 模式下，也只会运行一次
   */
  afterInitialized: SyncHook<[BuilderInstance]>;
  /**
   * 开始构建
   *   - 初始化之后
   *   - `watch`模式时每次构建之初
   */
  start: AsyncSeriesHook<[]>;
  /**
   * 编译结束
   *   - watch 模式下，也只会在最后触发
   */
  done: AsyncSeriesHook<[BuilderHookContext]>;
  /**
   * 构建成功
   *   - `watch`模式下，每次成功的构建均会触发
   */
  success: AsyncSeriesHook<[AssetData[], BuilderHookContext]>;
  /**
   * 构建失败
   *   - `watch`模式下，每次失败的构建均会触发
   */
  failed: AsyncSeriesHook<[ErrorData[]]>;
  /**
   * 构建结束
   *
   *  - 成功/失败处理返回且计时结算后，关闭构建器之前
   *  - 每轮实际构建触发一次，等待者重放结束回调时不触发
   */
  buildEnd: AsyncSeriesHook<[BuilderHookContext]>;
  /**
   * 处理资源
   *   - 返回资源列表数组
   *   - 提交处理结果时返回新数组，跳过时返回原数组
   */
  processAssets: AsyncSeriesWaterfallHook<[AssetData[]]>;
  /**
   * 文件变更
   */
  filesChange: AsyncParallelHook<[string[]]>;
  /**
   * 监听器创建后
   */
  watcher: AsyncSeriesHook<[FSWatcher]>;
  /**
   * 打包器创建后
   *   - 初始化末尾，每个实例只触发一次，用于注册插件
   */
  bundler: SyncHook<[BundlerInstance]>;
  /** 每轮打包之前 */
  beforeBundler: AsyncSeriesHook<[BuilderHookContext]>;
  /**
   * 打包代码完成
   */
  afterBundler: AsyncSeriesHook<[BuilderHookContext]>;
  /**
   * 运行器创建后
   *   - 运行代码之前
   */
  runner: SyncHook<[RunnerInstance]>;
  /**
   * 运行代码完成
   */
  afterRunner: AsyncSeriesHook<[BuilderHookContext]>;
}

/** 打包器钩子 */
export interface BundlerHooks {
  /**
   * 初始化
   *   - 构建开始之前
   */
  initialization: SyncWaterfallHook<[BuildOptions]>;
  /** 路径请求 */
  resolve: AsyncSeriesBailHook<[OnResolveArgs], OnResolveCallbackResult>;
  /** 读取文件 */
  load: AsyncSeriesBailHook<[OnLoadArgs], OnLoadCallbackResult>;
  /** 代码转换 */
  transform: AsyncSeriesWaterfallHook<[TransformState, TransformContext]>;
  /** 路径请求结果 */
  resolveResult: AsyncSeriesHook<[OnResolveResult, OnResolveArgs]>;
  /** 转换完成后的最终读取结果，包含所有附加依赖 */
  loadResult: AsyncSeriesHook<[OnLoadResult, OnLoadArgs]>;
}

/** 列表数据 */
interface ListRenderData {
  /** 列表第几页 */
  index: number;
  /** 列表总页数 */
  count: number;
  /** 列表页网址 */
  pathname: string;
}

/** 列表页数据 */
export interface PostListData extends ListRenderData {
  /** 列表页包含的文章 */
  posts: PostExportData[];
}

/** 带标题的列表页数据 */
export interface PostListDataWithTitle extends PostListData {
  /** 列表标题 */
  listTitle: string;
}

/** 链接数据 */
interface UrlData {
  /** 链接标题 */
  title: string;
  /** 链接副标题 */
  subTitle: string;
  /** 链接地址 */
  url: string;
}

/** 项目列表页数据 */
export interface UrlListData extends ListRenderData {
  /** 列表标题 */
  listTitle: string;
  /** 项目列表 */
  data: UrlData[];
}

/** 运行器钩子 */
export interface RuntimeHooks {
  /** 运行开始前 */
  beforeStart: AsyncSeriesHook<[]>;
  /** 文章数据准备完成 */
  afterPostDataReady: AsyncSeriesHook<[PostBasicData[]]>;
  /** 所有实例就绪 */
  afterReady: AsyncSeriesHook<[BuildContext]>;
  /** 选择参与本轮预渲染和正式渲染的页面，未选中页面的产物由筛选插件补齐 */
  selectRenderPages: AsyncSeriesWaterfallHook<[IPage[], BuildContext]>;
  /** 预构建完成后，正式构建前 */
  beforeBuild: AsyncSeriesHook<[BuildContext]>;
  /** 页面渲染前 */
  beforePageRender: AsyncSeriesHook<[BuildContextWithPage]>;
  /** 页面渲染后 */
  afterPageRender: AsyncSeriesHook<[BuildContextWithPage]>;
  /**
   * 处理资源
   *   - 返回资源列表数组
   */
  processAssets: AsyncSeriesWaterfallHook<[AssetData[]]>;
  /**
   * 完成构建
   *   - 资源数组
   */
  afterBuild: AsyncSeriesHook<[AssetData[]]>;
}
