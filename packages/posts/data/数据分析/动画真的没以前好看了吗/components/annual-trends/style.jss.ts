import { createStyles, TextSecondary } from '@blog/styles/compile';

export default createStyles({
  chart: { display: 'block', fontVariantNumeric: 'tabular-nums' },
  legend: {
    display: 'flex', alignItems: 'center', gap: 34, fontSize: 24, color: TextSecondary,
    '& span': { display: 'inline-flex', alignItems: 'center', gap: 12 },
  },
});
