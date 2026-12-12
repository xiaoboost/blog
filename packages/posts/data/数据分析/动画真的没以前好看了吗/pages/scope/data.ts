import annual from '../annual-data.json';

export const listed = annual.reduce((sum, year) => sum + year.listed, 0);
export const rated = annual.reduce((sum, year) => sum + year.rated, 0);
export const selected = annual.reduce((sum, year) => sum + year.rated50, 0);

// 2026-12-02 归档中，按作品累加评分人数。同一用户评价两部作品计两票。
export const votes = { selected: 15_988_285, total: 16_130_702 };

// 同一批条目按作品的评分人数筛选，汇总入选部数、评分票数、1980 年入选数，
// 以及 2020〜2024 年相对 2010〜2014 年的整体均分变化。
export const thresholds = [
  { minimum: 10, titles: 15_155, votes: 16_103_361, year1980: 33, decadeChange: -0.52 },
  { minimum: 30, titles: 11_832, votes: 16_044_208, year1980: 19, decadeChange: -0.48 },
  { minimum: 50, titles: selected, votes: votes.selected, year1980: annual[0].rated50, decadeChange: -0.49 },
  { minimum: 100, titles: 8_715, votes: 15_869_865, year1980: 10, decadeChange: -0.48 },
];
