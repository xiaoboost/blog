import { BgSecondary, createStyles, FontBody, TextPrimary, TextSecondary } from '@blog/styles/compile';

export default createStyles({
  layout: { display: 'grid', gridTemplateRows: 'auto repeat(2, minmax(0, 1fr))', rowGap: 22 },
  metadata: {
    marginTop: 12, color: TextSecondary, fontSize: 25,
    '& p': { margin: 0 },
  },
  figure: {
    display: 'grid', gridTemplateColumns: 'minmax(0, 112fr) minmax(0, 55fr)',
    gridTemplateRows: 'auto minmax(0, 1fr)', columnGap: 50, margin: 0, minHeight: 0,
    '& h3': { fontFamily: FontBody, margin: 0, fontSize: 30, lineHeight: 1.35 },
    '& figcaption': {
      gridArea: '1 / 2 / 3 / 3', alignSelf: 'center', fontSize: 25, lineHeight: 1.55, color: TextPrimary,
      '& strong': { display: 'block', fontSize: 30, lineHeight: 1.4 },
      '& p': { margin: '14px 0 0' },
    },
  },
  figureHeader: { gridArea: '1 / 1', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  legend: {
    display: 'flex', gap: 24, color: TextSecondary, fontSize: 23,
    '& span': { display: 'inline-flex', alignItems: 'center', gap: 8 },
  },
  chart: { gridArea: '2 / 1', display: 'block', width: '100%', minHeight: 0, fontVariantNumeric: 'tabular-nums' },
  point: { stroke: BgSecondary, strokeWidth: 2 },
  provisional: { fill: BgSecondary, strokeWidth: 2.5 },
  annotation: { fill: 'currentColor', fontSize: 24, stroke: BgSecondary, strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round' },
});
