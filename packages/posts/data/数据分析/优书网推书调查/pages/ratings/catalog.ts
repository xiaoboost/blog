import leaders from './leaders.json';

// 两份前十榜均从至少 50 人评分的书里取。九分以上（含）的 24 条已逐本区分网络小说和其他读物。
// 同分并列，展示顺序按评分人数降序。评分、人数和字数均来自同一份优书网备份。
function topTen(books: typeof leaders) {
  return books.slice(0, 10).map(book => ({
    ...book,
    rank: books.findIndex(item => item.score === book.score) + 1,
  }));
}

export const overall = topTen(leaders);
export const novels = topTen(leaders.filter(book => book.webNovel));
