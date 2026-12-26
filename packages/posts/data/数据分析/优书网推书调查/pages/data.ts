import openingData from './opening-data.json';

// 只保留 2024 年 7 月优书网快照的汇总值。星级数组按一星至五星排列。
export const opening = openingData;
export const community = opening.community;

export function formatNumber(value: number) {
  return value.toLocaleString('zh-CN');
}

export function formatMonth(value: string) {
  const [year, month] = value.split('-');
  return `${year} 年 ${Number(month)} 月`;
}

export function total(counts: number[]) {
  return counts.reduce((sum, count) => sum + count, 0);
}

export function percentage(count: number, all: number) {
  return `${(count / all * 100).toFixed(1)}%`;
}
