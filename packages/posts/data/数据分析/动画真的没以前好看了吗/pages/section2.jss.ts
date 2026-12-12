import { BgSecondary, BorderPrimary, createStyles, FontBody, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor, warmColor } from './section2-colors';

export default createStyles({
  body: {
    flex: 1, minHeight: 0,
    display: 'grid', gridTemplateColumns: 'minmax(0, 115fr) minmax(0, 52fr)', columnGap: 50,
  },
  bodyWideLeft: {
    flex: 1, minHeight: 0,
    display: 'grid', gridTemplateColumns: 'minmax(0, 122fr) minmax(0, 45fr)', columnGap: 48,
  },
  visualStack: {
    display: 'flex', flexDirection: 'column', gap: 24, minHeight: 0,
  },
  panel: {
    flex: 1, display: 'flex', flexDirection: 'column', margin: 0, minHeight: 0,
    '& h3': { fontFamily: FontBody, margin: 0, fontSize: 27, lineHeight: 1.35 },
  },
  panelHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 16,
  },
  legend: {
    display: 'flex', flexWrap: 'wrap', gap: 18, color: TextSecondary, fontSize: 21,
    '& span': { display: 'inline-flex', alignItems: 'center', gap: 7 },
  },
  chart: {
    flex: 1, display: 'block', width: '100%', minHeight: 0, fontVariantNumeric: 'tabular-nums',
  },
  insights: {
    display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 44,
    padding: '0 0 30px',
    fontSize: 24, lineHeight: 1.6, color: TextPrimary,
    '& > div > strong': { display: 'block', fontSize: 29, lineHeight: 1.35 },
    '& p': { margin: '10px 0 0' },
    '& p strong': { fontWeight: 600 },
  },
  transition: {
    margin: '-8px 0 0 !important', paddingTop: 30,
    borderTop: `1px solid ${BorderPrimary}`,
    color: TextSecondary,
  },
  compactTable: {
    fontSize: 21, whiteSpace: 'nowrap',
    '& th, & td': { padding: '8px 12px' },
  },
  highlight: { color: accentColor, fontWeight: 600 },
  highlightWarm: { color: warmColor, fontWeight: 600 },
  svgLabel: {
    fill: 'currentColor', fontSize: 21, fontFamily: 'inherit',
  },
  svgValue: {
    fill: 'currentColor', fontSize: 20, fontWeight: 600, fontFamily: 'inherit',
  },
  svgMuted: {
    fill: TextSecondary, fontSize: 19, fontFamily: 'inherit',
  },
  svgHalo: {
    stroke: BgSecondary, strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round',
  },
});
