/** 静态资源数据 */
export interface AssetData {
  path: string;
  content: Buffer;
}

/** 通用 link 声明 */
export interface LinkAssetData {
  rel: string;
  href: string;
  type?: string;
  title?: string;
}

/** 图片元数据 */
export interface ImageMetadata {
  /** 图片宽 */
  width: number;
  /** 图片高 */
  height: number;
  /** 图片类别 */
  mimeType: string;
}

/** 图片资源数据 */
export interface ImageResource extends ImageMetadata {
  /** 图片资源路径 */
  src: string;
}

/** 脚本资源引用及标签配置；文件内容通过普通 AssetData 输出 */
export interface ScriptAssetData {
  /** 脚本标签标识 */
  id?: string;
  /** 脚本资源路径 */
  src: string;
  /** 脚本类型，默认 text/javascript */
  type?: 'text/javascript' | 'module';
  /** 文档解析完成后执行 */
  defer?: boolean;
  /** 下载完成后执行 */
  async?: boolean;
  /** 跨域请求方式 */
  crossOrigin?: 'anonymous' | 'use-credentials';
}

/** 样式资源引用及标签配置；文件内容通过普通 AssetData 输出 */
export type StyleAssetData = {
  /** 应用样式的媒体条件，如 print 或 screen and (min-width: 768px) */
  media?: string;
} & (
  | {
    inline?: false;
    href: string;
    crossOrigin?: 'anonymous' | 'use-credentials';
    css?: never;
  }
  | {
    inline: true;
    css: string;
    href?: never;
    crossOrigin?: never;
  }
);

export type PreloadAs = 'font' | 'style' | 'script' | 'image' | 'fetch';

export interface PreloadAssetData {
  /** 资源路径 */
  href: string;
  /** 标签的 as 属性 */
  as: PreloadAs;
  /**
   * 标签的 type 属性
   *
   * @description 如 `font/woff2`、`text/css` 等
   */
  type?: string;
  /**
   * 标签的 crossOrigin 属性
   *
   * @description 如 `anonymous`、`use-credentials`
   */
  crossOrigin?: 'anonymous' | 'use-credentials';
  /**
   * 标签的 media 属性
   *
   * @description 如 `screen and (min-width: 768px)`
   */
  media?: string;
}
