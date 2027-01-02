import { getPageIndexes } from '@blog/shared';
import { describe, expect, it } from '@blog/test-toolkit';

describe('分页页码', () => {
  it('跨越省略号边界时没有越界、重复或遗漏当前页', () => {
    for (let count = 1; count <= 40; count++) {
      for (let index = 0; index < count; index++) {
        const items = getPageIndexes(index, count);
        const pages = items.filter((item): item is number => typeof item === 'number');

        if (count <= 3) {
          expect(items).length(count);
        }
        else if (count >= 20) {
          expect(items).include('gap');
        }

        expect(pages).include(index);
        expect(pages[0]).eq(0);
        expect(pages.at(-1)).eq(count - 1);
        expect([...new Set(pages)].sort((a, b) => a - b)).deep.eq(pages);
      }
    }
  });
});
