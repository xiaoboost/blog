import type { SectionConfig } from '@blog/types';

export type PageInfo = Pick<SectionConfig, 'title' | 'chapter'>;
export interface Entry {
  index: number;
  name: string;
}

export function formatPage(index: number) {
  return String(index + 1).padStart(2, '0');
}

export function pagePosition(index: number, count: number) {
  return count === 1 ? 1 : index / (count - 1);
}

/** 没有章节标记时，目录仍可以按页跳转。封面不额外生成圆点。 */
export function getDirectory(pages: PageInfo[]) {
  const chapters: Entry[] = [];
  pages.forEach(({ chapter }, index) => {
    if (chapter) {
      chapters.push({ index, name: chapter });
    }
  });

  if (!chapters.length) {
    return {
      chapters,
      entries: pages.map(({ title }, index) => ({ index, name: title || `第 ${index + 1} 页` })),
    };
  }

  const entries = chapters.slice();

  if (chapters[0].index > 0) {
    entries.unshift({ index: 0, name: chapters[0].index > 1 ? '封面与说明' : '封面' });
  }

  return { chapters, entries };
}

/** 手指点到相邻圆点的重叠区域时打开目录，拖动时始终精确到页。 */
export function seekTarget(
  x: number,
  width: number,
  count: number,
  chapters: Entry[],
  touch: boolean,
  dragging: boolean,
) {
  const ratio = Math.max(0, Math.min(1, x / width));
  const index = Math.round(ratio * (count - 1));

  if (dragging || index === 0 || index === count - 1) {
    return { index, crowded: false };
  }

  const position = (entry: Entry) => pagePosition(entry.index, count) * width;
  const radius = touch ? 22 : Math.min(9, width / (count - 1) / 2);
  const mark = chapters.find((entry) => Math.abs(position(entry) - x) <= radius);

  if (!mark) {
    return { index, crowded: false };
  }

  const crowded = touch && chapters.some((entry) => (
    entry !== mark && Math.abs(position(entry) - position(mark)) < 2 * radius
  ));
  return { index: mark.index, crowded };
}
