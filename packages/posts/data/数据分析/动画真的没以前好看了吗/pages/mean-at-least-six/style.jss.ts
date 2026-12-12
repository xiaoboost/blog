import { BgSecondary, BorderPrimary, createStyles, FontBody, TextPrimary, TextSecondary } from '@blog/styles/compile';

export default createStyles({
  body: {
    flex: 1, minHeight: 0,
    display: 'grid', gridTemplateColumns: 'minmax(0, 115fr) minmax(0, 52fr)', columnGap: 50,
  },
  figure: {
    display: 'flex', flexDirection: 'column', margin: 0, minHeight: 0,
    '& h3': { fontFamily: FontBody, margin: 0, fontSize: 30, lineHeight: 1.35 },
  },
  figureHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  legend: {
    display: 'flex', gap: 22, color: TextSecondary, fontSize: 22,
    '& span': { display: 'inline-flex', alignItems: 'center', gap: 8 },
  },
  chart: { flex: 1, display: 'block', width: '100%', minHeight: 0, fontVariantNumeric: 'tabular-nums' },
  point: { stroke: BgSecondary, strokeWidth: 2 },
  provisional: { fill: BgSecondary, strokeWidth: 2.5 },
  annotation: {
    fill: 'currentColor', fontSize: 23, fontWeight: 500,
    stroke: BgSecondary, strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round',
  },
  bandLabel: {
    fill: TextSecondary, fontSize: 21,
    stroke: BgSecondary, strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round',
  },
  insights: {
    display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 34,
    fontSize: 24, lineHeight: 1.55, color: TextPrimary,
    '& strong': { display: 'block', fontSize: 29, lineHeight: 1.35 },
    '& p': { margin: '10px 0 0' },
  },
  transition: {
    margin: '0 !important', paddingTop: 24,
    borderTop: `1px solid ${BorderPrimary}`,
    color: TextSecondary,
  },
});
