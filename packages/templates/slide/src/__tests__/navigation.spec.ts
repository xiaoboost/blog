import { deepStrictEqual, strictEqual } from 'node:assert/strict';
import { describe, it } from '@blog/test-toolkit';
import { getDirectory, pagePosition, seekTarget } from '../player/navigation';

describe('幻灯片目录和阅读进度', () => {
  it('只给标记的页面加圆点，插入页面后按新顺序生成目录', () => {
    const pages = [
      { title: '封面' },
      { chapter: '第一节' },
      {},
      { chapter: '第二节' },
    ];
    strictEqual(getDirectory(pages).entries[0].name, '封面');
    const { entries, chapters } = getDirectory([{}, ...pages]);
    deepStrictEqual(chapters, [{ index: 2, name: '第一节' }, { index: 4, name: '第二节' }]);
    deepStrictEqual(entries.map(({ index }) => index), [0, 2, 4]);
    deepStrictEqual(getDirectory(pages.slice(1)).entries.map((entry) => entry.index), [0, 2]);
  });

  it('没有章节时按页列出目录，无标题时回退到页码', () => {
    const { entries, chapters } = getDirectory([{ title: '前言' }, {}]);
    deepStrictEqual(chapters, []);
    strictEqual(entries[0].name, '前言');
    strictEqual(entries[1].name.includes('2'), true);
  });

  it('首尾两页位于轨道两端，单页直接显示读完', () => {
    strictEqual(pagePosition(0, 1), 1);
    strictEqual(pagePosition(0, 33), 0);
    strictEqual(pagePosition(8, 33), 0.25);
    strictEqual(pagePosition(32, 33), 1);
    strictEqual(seekTarget(-20, 800, 33, [], false, true).index, 0);
    strictEqual(seekTarget(900, 800, 33, [], false, true).index, 32);
  });

  it('触屏密集圆点打开目录，拖动和鼠标悬停仍可定位相邻的普通页', () => {
    const chapters = [{ index: 2, name: '第一节' }, { index: 6, name: '第二节' }];
    strictEqual(seekTarget(12, 336, 57, chapters, true, false).crowded, true);
    strictEqual(seekTarget(36, 336, 57, chapters, true, false).crowded, true);
    strictEqual(seekTarget(36, 1008, 57, chapters, true, false).crowded, false);
    deepStrictEqual(seekTarget(18, 336, 57, chapters, true, true), { index: 3, crowded: false });
    strictEqual(seekTarget(18, 336, 57, chapters, false, false).index, 3);
  });
});
