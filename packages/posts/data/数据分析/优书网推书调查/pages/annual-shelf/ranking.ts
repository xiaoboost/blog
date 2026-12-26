import annual from './annual.json';

export const { years, books } = annual;
const shelfSize = 12;

// 数据只收录进过任一年热度榜前一百名的书，保留它们逐年的留评人数。
// 书架只摆十二本，下一页与员丘的书单对照时仍用全部上榜作品。
export const rankings = years.map((year, index) => {
  const sorted = books.map(book => ({ ...book, count: book.people[index] }))
    .sort((a, b) => b.count - a.count);
  let rank = 0;
  const list = sorted.slice(0, shelfSize).map((book, i) => {
    if (book.count !== sorted[i - 1]?.count) rank = i + 1;
    return { ...book, rank };
  });
  return { year, list };
});

type RankedBook = typeof rankings[number]['list'][number];

export function spineSize(title: string) {
  if (title.length <= 7) return 38;
  if (title.length <= 10) return 30;
  return title.length > 18 ? 25 : 28;
}

export function bookLabel(book: RankedBook) {
  return `第 ${book.rank} 名，《${book.title}》，${book.author}，${book.count} 人留评`;
}
