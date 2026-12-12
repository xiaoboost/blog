import data from '../section4-data.json';

const { annual, periods, matchWindowDays, bands } = data.longReviews;

export { annual, periods, matchWindowDays };
export const firstYear = annual[0];
export const lastYear = annual[annual.length - 1];

// Each rated comment counts once, even when its author wrote several matching reviews.
export const matchRates = bands.map(band => ({
  label: band.label,
  perTenThousand: band.periods.map(cell => 10_000 * cell.matched / cell.comments),
}));

const low = matchRates[0].perTenThousand;
const high = matchRates[matchRates.length - 1].perTenThousand;
export const earlyLow = Math.round(low[0]);
export const recentLow = Math.round(low[low.length - 1]);
export const earlyHigh = Math.round(high[0]);
export const recentHigh = Math.round(high[high.length - 1]);
