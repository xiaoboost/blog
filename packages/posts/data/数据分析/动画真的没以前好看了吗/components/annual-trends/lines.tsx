import annual from '../../pages/annual-data.json';

export type AnnualRow = (typeof annual)[number];

export const lineColors = ['#318b84', '#bb704e', '#587eae'];
export const last = annual[annual.length - 1];
export const yearTicks = annual.map(row => row.year)
  .filter(year => year % 5 === 0 && year < last.year - 1).concat(last.year);
export const tickStyle = { fill: 'currentColor', fontSize: 23, fontFamily: 'inherit', opacity: 0.75 };
