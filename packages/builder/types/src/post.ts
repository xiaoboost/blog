import type { Root } from 'mdast';
import type { FC } from 'react';

import type { SlideConfig } from './slide';
import type { TemplateResources } from './template';

/** 文章原始数据 */
export interface PostMeta {
  /** 文章标题 */
  title: string;
  /** 文章创建时间 */
  create: string;
  /** 文章原文 */
  content: string;
  /** 文章简介 */
  description?: string;
  /** 文章封面图，相对于文章目录的本地图片路径 */
  coverImage?: string;
  /** 文章链接 */
  pathname?: string;
  /** 是否启用目录 */
  toc?: boolean;
  /** 文章代码块是否默认启用类型提示与诊断 */
  lsp?: boolean;
  /** 是否可以被列表检索 */
  public?: boolean;
  /** 文章标签 */
  tags?: string[];
  /** 文章最后更新时间 */
  update?: string;
  /** 文章模板 */
  template?: string;
  /** 是否是草稿 */
  draft?: boolean;
}

/** 标签数据 */
interface Tag {
  name: string;
  url: string;
}

/** 文章基础属性 */
export interface PostBasicData {
  /** 文章标题 */
  title: string;
  /** 文章创建时间 */
  create: number;
  /** 文章最后更新时间 */
  update: number;
  /** 文章标签 */
  tags: Tag[];
  /** 是否可以被列表检索 */
  public: boolean;
  /** 文章简介 */
  description: string;
  /** 文章封面图，相对于文章目录的本地图片路径 */
  coverImage: string | null;
  /** 网页链接 */
  pathname: string;
  /** 文件路径 */
  filePath: string;
  /** 语法树数据 */
  ast: Root;
  /** 是否启用目录 */
  toc: boolean;
  /** 文章代码块是否默认启用类型提示与诊断 */
  lsp: boolean;
  /** 文章模板 */
  template: string;
  /** 是否是草稿 */
  draft: boolean;
}

/** 文章属性 */
export interface PostData extends PostBasicData {
  /** 文章原文 */
  content: string;
}

/** 解析和预渲染阶段收集的文章配置 */
export interface PostConfig {
  /** 普通文章解析时统计的正文字数 */
  wordCount?: number;
  /** 预渲染时收集的幻灯片配置 */
  slide?: SlideConfig;
}

/** 文章导出数据 */
export interface PostExportData {
  /** 文章数据 */
  data: PostBasicData;
  /** 文章配置 */
  config: PostConfig;
  /** 合并模板、组件和文章自身声明的资源 */
  resources: TemplateResources;
}

/** 包含渲染函数的文章导出数据 */
export interface PostExportDataWithComponent extends PostExportData {
  /** 渲染函数 */
  Component: FC<Record<string, any>>;
}

/** 列表导出的文章数据 */
export type PostsExportType = PostExportDataWithComponent[];

/** 解析器类型 */
export interface Parser {
  parse(code: string): Root;
  stringify(node: any): string;
}
