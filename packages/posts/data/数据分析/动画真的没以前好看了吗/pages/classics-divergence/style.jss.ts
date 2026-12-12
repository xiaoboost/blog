import { BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';

const trackColumns = '152px 76px minmax(0, 1fr) 202px';

export default createStyles({
  pair: {
    flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 48, alignContent: 'center',
  },
  work: {
    minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16,
    '& + &': { borderLeft: `1px solid ${BorderPrimary}`, paddingLeft: 48 },
    '& h3': { margin: 0, fontSize: 35, lineHeight: 1.25, color: TextPrimary },
  },
  result: {
    display: 'flex', alignItems: 'baseline', gap: 18, fontVariantNumeric: 'tabular-nums',
    '& strong': { fontSize: 36 }, '& span': { fontSize: 23, color: TextSecondary },
  },
  legend: { display: 'flex', flexWrap: 'wrap', gap: 24, fontSize: 20, color: TextSecondary },
  chart: { display: 'block', width: '100%', height: 166, fontVariantNumeric: 'tabular-nums' },
  findings: { margin: '0 0 2px', fontSize: 23, lineHeight: 1.5, color: TextPrimary },
  quote: {
    margin: 0, paddingLeft: 14, borderLeft: `3px solid ${BorderPrimary}`,
    fontSize: 23, lineHeight: 1.45, color: TextPrimary,
    '& cite': { display: 'block', fontSize: 18, color: TextSecondary, fontStyle: 'normal', marginBottom: 3 },
  },
  toradora: {
    flex: 1, minHeight: 0, display: 'grid', alignItems: 'center',
    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 68,
  },
  torPanel: {
    margin: 0,
    '& h3': { margin: '0 0 32px', fontSize: 29 },
    '& figcaption': { fontSize: 22, color: TextSecondary, lineHeight: 1.5 },
  },
  trackHead: {
    display: 'grid', gridTemplateColumns: trackColumns, gap: 12, fontSize: 20, color: TextSecondary,
    '& span:last-child': { gridColumn: '3 / 5' },
  },
  gender: {
    marginTop: 44, paddingTop: 34, borderTop: `1px solid ${BorderPrimary}`,
    '& h3': { marginBottom: 12 },
    '& p': { margin: 0, fontSize: 24, lineHeight: 1.6 },
  },
  trackRow: {
    display: 'grid', gridTemplateColumns: trackColumns, alignItems: 'center',
    gap: 12, margin: '32px 0', fontSize: 24, fontVariantNumeric: 'tabular-nums',
    '& strong': { fontWeight: 600, whiteSpace: 'nowrap' },
  },
  track: { height: 14, background: BorderPrimary, borderRadius: 3, '& span': { display: 'block', height: '100%', borderRadius: 3 } },
  voices: {
    display: 'flex', flexDirection: 'column', gap: 24,
    '& > p:last-child': { marginBottom: 0, fontSize: 24, lineHeight: 1.55 },
  },
});
