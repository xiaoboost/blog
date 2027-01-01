import { createFontFaceStyles, mergeStyles, CustomFont } from '@blog/styles/compile';
import { getFontPath } from '../constant/font';

export default mergeStyles(
  // 只对已预加载的常规字重使用 optional，避免迟到的字体让日期和摘要重新换行。
  createFontFaceStyles(CustomFont.Lato, 'normal', 'normal', getFontPath('Lato', 'Regular'), 'optional'),
  createFontFaceStyles(CustomFont.Lato, 'normal', 'bold', getFontPath('Lato', 'Bold')),
  createFontFaceStyles(CustomFont.Lato, 'italic', 'normal', getFontPath('Lato', 'Italic')),
  createFontFaceStyles(CustomFont.Lato, 'italic', 'bold', getFontPath('Lato', 'BoldItalic')),
  // 英文斜体样式重载
  createFontFaceStyles(CustomFont.EMLora, 'normal', 'normal', getFontPath('Lora', 'Italic')),
);
