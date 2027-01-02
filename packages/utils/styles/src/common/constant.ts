// cSpell:disable

/** 自定义字体名称枚举 */
export const CustomFont = {
  /** 英文正文 */
  Lato: '"Lato"',
  /** 斜体英文 */
  EMLora: '"EM-Lora"',
};

/** 默认黑体字 */
const SansFonts = [
  /** 思源黑体 */
  '"Source Han Sans SC"',
  '思源黑体',
  /** MacOS 默认字体 */
  '-apple-system',
  /** MacOS 苹方 */
  '"PingFang SC"',
  /** MacOS 冬青黑 */
  '"Hiragino Sans GB"',
  /** Linux 文泉驿黑体 */
  '"WenQuanYi Micro Hei"',
  /** 安卓默认字体 */
  '"Noto Sans CJK SC"',
  /** Windows 微软雅黑 */
  '"Microsoft YaHei"',
  'sans-serif',
];

/** 默认字体 */
export const FontDefault = /* @__PURE__ */ [
  CustomFont.Lato,
  ...SansFonts,
].join(',');

/** 衬线字体 */
export const FontSerif = /* @__PURE__ */ [
  /** 思源宋体 */
  '"Source Han Serif"',
  '"思源宋体"',
  /** MocOS 宋体 */
  '"Songti SC"',
  /** MacOS 华文宋体 */
  'STSong',
  /* Android 衬线字体 */
  '"Noto Serif CJK SC"',
  /** windows 中易中宋 */
  'STZhongsong',
  /** windows 宋体 */
  'SimSun',
  /* 跨平台英文字体 */
  'Georgia',
  '"Times New Roman"',
  'serif',
].join(',');

/** 等宽字体 */
export const FontMono = /* @__PURE__ */ [
  'Menlo',
  'Monaco',
  'Consolas',
  '"Courier New"',
  '"Sarasa Mono SC"',
  '"等距更纱黑体 SC"',
  ...SansFonts,
].join(',');

/** 网站宽度 */
export const mainWidth = 900;
/** 文章主体和顶栏的空隙高度 */
export const headerBodyMargin = 20;
// 每个模板字符串单独用纯函数调用包裹，便于 esbuild 移除未使用的媒体查询。
/** 移动端判断，供 matchMedia 使用 */
export const mediaPhoneQuery: string = /* @__PURE__ */ (() => `only screen and (max-width: ${mainWidth}px)`)();
/** 移动端判断 */
export const mediaPhone: string = /* @__PURE__ */ (() => `@media ${mediaPhoneQuery}`)();
/** PC 端判断 */
export const mediaPc: string = /* @__PURE__ */ (() => `@media only screen and (min-width: ${mainWidth}px)`)();
/** 暗色模式 */
export const DarkMode = '@media (prefers-color-scheme: dark)';
/** 标题元素选择器 */
export const getHeadSelector = (pre = '') => {
  return Array(5)
    .fill(0)
    .map((_, i) => `${pre}h${i + 1}`)
    .join(',');
};
