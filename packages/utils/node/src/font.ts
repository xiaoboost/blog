import { Buffer } from 'buffer';
import { createHash } from 'crypto';
import fs from 'fs/promises';
import type {
  AssetData,
  IFontBucket,
  IFontBucketBuildOptions,
  IFontBucketOptions,
  RuntimeContext,
} from '@blog/types';
import subsetFont from 'subset-font';
import { normalize } from './path';
import { toPinyin } from './string';

const subsetOptions = { targetFormat: 'woff2', noLayoutClosure: true } as const;

interface FontData {
  content: Buffer;
  digest?: string;
}

interface FontCache {
  files: Map<string, FontData & { version: string }>;
  subsets: Map<string, Buffer>;
}

/** 同一轮的并发请求共享一次操作，失败后允许重试。 */
function requestOnce<T>(pending: Map<string, Promise<T>>, key: string, load: () => Promise<T>) {
  let request = pending.get(key);

  if (!request) {
    request = load().catch((error) => {
      pending.delete(key);
      throw error;
    });
    pending.set(key, request);
  }

  return request;
}

export class FontBucket implements IFontBucket {
  /** 跨轮只保留上一轮使用过的文件和子集。请求、页面路径和样式均不跨轮复用。 */
  static createCache(getAccessor?: RuntimeContext['getAccessor']) {
    const storage = getAccessor?.<FontCache>('font-bucket:cache');
    const saved = storage?.get();
    // 旧 Map 和普通对象会引用创建它们的 VM。只沿用 Buffer，索引在本轮重建。
    const previous: FontCache = { files: new Map(), subsets: new Map(saved?.subsets) };
    saved?.files.forEach((file, path) => previous.files.set(path, { ...file }));
    const current: FontCache = { files: new Map(), subsets: new Map() };
    storage?.set(current);

    return {
      previous,
      current,
      pendingFiles: new Map<string, Promise<FontData>>(),
      pendingSubsets: new Map<string, Promise<Buffer>>(),
      buffers: new WeakMap<Buffer, FontData>(),
    };
  }

  private options: IFontBucketOptions;

  private chars = new Set<string>();

  private minFont: Buffer | null = null;
  private cssCode: string | null = null;

  /** build 后确定的路径 */
  private fontPath: string | null = null;
  private cssPath: string | null = null;

  /** build 后确定的字体家族名 */
  private fontName: string | null = null;

  constructor(options: IFontBucketOptions, private readonly cache = FontBucket.createCache()) {
    this.options = { ...options };
  }

  get isBuilt() {
    return this.minFont !== null && this.cssCode !== null;
  }

  get isEmpty() {
    return this.chars.size === 0;
  }

  getClassName(): string {
    return (this.options.className ?? this.getFontFamily()).replace(/[. "]/g, '-');
  }

  addText(...texts: string[]) {
    for (const text of texts) {
      if (!text) {
        continue;
      }

      for (const ch of text.normalize('NFC')) {
        this.chars.add(ch);
      }
    }
  }

  getChars() {
    return new Set(this.chars);
  }

  getFontFaceCss(): string {
    if (!this.fontPath) {
      throw new Error('字体文件未生成，请先运行 build 方法');
    }

    const weight = this.options.fontWeight ?? 400;
    return `@font-face{font-family:"${this.getFontFamily()}";font-weight:${weight};src:url("${this.fontPath}")format('woff2')}`;
  }

  getClassNameCss(): string {
    if (!this.minFont) {
      throw new Error('字体文件未生成，请先运行 build 方法');
    }

    const className = this.getClassName();
    const fontFamily = this.getFontFamily();
    const fallback = this.options.fallbackFont ?? 'sans-serif';
    const weight = this.options.fontWeight;
    const weightCss = weight === undefined ? '' : `;font-weight:${weight}`;
    return `.${className}{font-family:"${fontFamily}",${fallback}${weightCss}}`;
  }

  async build(buildOptions: IFontBucketBuildOptions) {
    if (this.isBuilt) {
      return;
    }

    const options = { ...this.options, ...buildOptions };
    const {
      format,
      scope = '/',
      cssFileName = 'font',
      minify = true,
    } = options;

    const font = await this.loadFont();
    this.minFont = minify ? await this.subsetFont(font) : font.content;

    // 字体文件名从 fontFamily 自动派生，不依赖 cssFileName
    this.fontName = toPinyin(
      options.fontFamily
        ? options.fontFamily.replace(/"/g, '')
        : cssFileName,
    );

    this.fontPath = normalize(scope, format({ path: `${this.fontName}.woff2`, content: this.minFont }));
    this.cssCode = `${this.getFontFaceCss()}${this.getClassNameCss()}`;
    this.cssPath = normalize(scope, format({ path: `${cssFileName}.css`, content: Buffer.from(this.cssCode) }));
  }

  getFont(): AssetData {
    if (!this.minFont || !this.fontPath) {
      throw new Error('字体文件未生成，请先运行 build 方法');
    }

    return { path: this.fontPath, content: this.minFont };
  }

  getCss(): AssetData {
    if (!this.cssCode || !this.cssPath) {
      throw new Error('样式文件未生成，请先运行 build 方法');
    }

    return { path: this.cssPath, content: Buffer.from(this.cssCode) };
  }

  private getFontFamily() {
    return this.fontName ?? (this.options.fontFamily ?? 'font').replace(/"/g, '');
  }

  private async loadFont(): Promise<FontData> {
    const { fontSource, fontContent, getFontContent } = this.options;
    const {
      previous,
      current,
      pendingFiles,
      buffers,
    } = this.cache;

    // 外部传入的 Buffer 只在本轮按引用复用，下一轮重新检查内容。
    const content = fontSource && getFontContent ? await getFontContent(fontSource) : fontContent;

    if (content) {
      let data = buffers.get(content);

      if (!data) {
        data = { content };
        buffers.set(content, data);
      }

      return data;
    }

    if (!fontSource) {
      throw new Error('FontBucket: 需要提供 fontSource 或 fontContent 至少一个');
    }

    const src = normalize(fontSource);
    return requestOnce(pendingFiles, src, async () => {
      const { mtimeMs, ctimeMs, size } = await fs.stat(src);
      const version = `${mtimeMs}:${ctimeMs}:${size}`;
      const cached = previous.files.get(src);
      const file = cached?.version === version
        ? cached
        : { version, content: await fs.readFile(src) };
      current.files.set(src, file);
      return file;
    });
  }

  private subsetFont(font: FontData): Promise<Buffer> {
    const { previous, current, pendingSubsets } = this.cache;
    // 摘要随文件版本保存，编辑正文时无需重新扫描整份字体。
    font.digest ??= createHash('sha256').update(font.content).digest('hex');
    const text = Array.from(this.chars).join('') || ' ';
    const key = JSON.stringify([font.digest, text, subsetOptions]);
    return requestOnce(pendingSubsets, key, async () => {
      const content = previous.subsets.get(key)
        ?? await subsetFont(font.content, text, subsetOptions);
      current.subsets.set(key, content);
      return content;
    });
  }
}
