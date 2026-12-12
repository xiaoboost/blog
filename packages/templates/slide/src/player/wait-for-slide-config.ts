import { waitForBrowserConfig } from '@blog/context/web';
import type { SlideConfig } from '@blog/types';

/** 检查 PPT 配置格式 */
function isSlideConfig(value: unknown): value is SlideConfig {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const config = value as Partial<SlideConfig>;
  return Array.isArray(config.sections) && config.sections.length > 0
    && config.sections.every((section) => section
      && (section.title === undefined || typeof section.title === 'string')
      && (section.chapter === undefined || (typeof section.chapter === 'string' && section.chapter.trim()))
      && Array.isArray(section.steps)
      && section.steps.every((step) => step && Array.isArray(step.actions)));
}

/** 读取 PPT 配置 */
export async function waitForSlideConfig(
  signal: AbortSignal,
  timeout = 8000,
): Promise<SlideConfig | undefined> {
  const { slide } = await waitForBrowserConfig(signal, timeout);

  if (slide !== undefined && !isSlideConfig(slide)) {
    throw new Error('幻灯片配置无效。');
  }

  return slide;
}
