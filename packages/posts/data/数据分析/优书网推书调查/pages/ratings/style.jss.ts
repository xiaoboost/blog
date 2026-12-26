import { BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor, secondaryColor } from '../constants';

const rule = `1px solid ${BorderPrimary}`;
const line = `3px solid ${secondaryColor}`;

export default createStyles({
  accent: { color: accentColor, fontWeight: 600 },
  mystery: { color: secondaryColor, fontWeight: 600 },
  distribution: {
    width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: 30,
    fontVariantNumeric: 'tabular-nums', textAlign: 'left',
    '& th, & td': { padding: '0 16px', borderBottom: rule, height: 55, fontWeight: 400 },
    '& thead th': { fontSize: 27, color: TextSecondary, borderBottom: line },
    '& thead th:first-child': { width: 160 },
    '& thead th:nth-child(2)': { width: 700 },
    '& th:nth-child(3), & td:nth-child(3)': { width: 135, textAlign: 'right' },
    '& th:last-child, & td:last-child': { paddingLeft: 70 },
    '& tbody th': { fontWeight: 600 },
    '& tbody tr$highlight > *': { background: `${accentColor}10`, color: accentColor, fontWeight: 600 },
    '& $highlight i': { background: accentColor },
  },
  highlight: {},
  amount: {
    display: 'grid', gridTemplateColumns: '1fr 162px', alignItems: 'center', textAlign: 'right',
    '& div': { height: 24, background: `${secondaryColor}10` },
    '& i': { display: 'block', height: '100%', background: secondaryColor },
  },
  firstPlace: { display: 'grid', width: '100%', gridTemplateColumns: '800px 1fr', gap: 128, alignItems: 'center' },
  list: {
    fontSize: 29, fontVariantNumeric: 'tabular-nums',
    '& > div': {
      display: 'grid', gridTemplateColumns: '116px 1fr 110px', alignItems: 'center', padding: '0 15px',
      borderBottom: rule, height: 56,
    },
    '& > div:first-child': { color: TextSecondary, borderBottom: line, fontSize: 25 },
    '& > div:nth-child(2)': { background: `${accentColor}11` },
    '& > div > :last-child': { textAlign: 'right' },
  },
  comments: {
    '&& h3': { fontSize: 42, margin: '0 0 46px -0.5em' },
    '& h3 span': { fontSize: 28, marginLeft: 24, color: TextSecondary, fontWeight: 400 },
    '& figure + figure': { borderTop: rule, marginTop: 32, paddingTop: 32 },
  },
  quote: {
    margin: 0,
    '& figcaption': { display: 'flex', alignItems: 'baseline', gap: 24, fontSize: 26, color: TextSecondary },
    '& figcaption em': { fontStyle: 'normal', marginLeft: 'auto', fontSize: 23, fontVariantNumeric: 'tabular-nums' },
    '& figcaption strong': { fontSize: 30, fontWeight: 600, color: TextPrimary },
    '& span': { color: accentColor, letterSpacing: 3 },
    '& blockquote': { margin: '12px 0 0', fontSize: 33, lineHeight: 1.65 },
    '& blockquote strong': { color: accentColor, fontWeight: 600 },
  },
  years: {
    width: '100%', fontSize: 25, fontVariantNumeric: 'tabular-nums',
    '& > div': {
      display: 'grid', gridTemplateColumns: '96px 460px 210px 1fr 210px', alignItems: 'center',
      padding: '0 14px', borderBottom: rule, height: 40,
    },
    '& > div:first-child': { color: TextSecondary, borderBottom: line, fontSize: 24, height: 44 },
    '& > div > :nth-child(3), & > div > :nth-child(5)': { textAlign: 'right' },
    '& > div > :nth-child(4)': { paddingLeft: 64 },
    '& time': { color: TextSecondary },
    '& $accent': { color: accentColor },
    '& $mystery': { color: secondaryColor },
  },
  meter: {
    display: 'grid', gridTemplateColumns: '1fr 64px', alignItems: 'center', gap: 12, textAlign: 'right',
    '& div': { height: 12, background: `${secondaryColor}16`, borderRadius: 1 },
    '& i': { display: 'block', height: '100%', background: secondaryColor, opacity: 0.72, borderRadius: 1 },
    '& b': { fontWeight: 500 },
  },
  low: {
    '& div': { background: `${accentColor}16` },
    '& i': { background: accentColor, opacity: 0.9 },
    '& b': { color: accentColor, fontWeight: 600 },
  },
  wanming: {
    display: 'grid', width: '100%', gridTemplateColumns: '940px 1fr', gap: 68, alignItems: 'center',
    '& figure + figure': { borderTop: rule, marginTop: 28, paddingTop: 28 },
    '& blockquote': { fontSize: 30 },
  },
  chartLegend: {
    display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40, marginBottom: 16,
    fontSize: 24, color: TextSecondary,
    '& span': { display: 'inline-flex', alignItems: 'center', gap: 8 },
    '& i': { display: 'inline-block', width: 22, height: 4, borderRadius: 2 },
    '& b': { display: 'inline-block', width: 12, height: 12, borderRadius: '50%' },
    '& s': { display: 'inline-block', width: 22, borderTop: '3px dashed currentColor', opacity: 0.55, textDecoration: 'none' },
  },
});
