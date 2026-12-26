import { BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor, secondaryColor } from '../constants';

const rule = `1px solid ${BorderPrimary}`;

export default createStyles({
  backlash: {
    display: 'grid', width: '100%', gridTemplateColumns: '1fr 820px', gap: 84, alignItems: 'center',
  },
  cases: {
    display: 'flex', flexDirection: 'column', gap: 28,
  },
  caseItem: {
    '& header': {
      display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12,
    },
    '& h3': { fontSize: 32, fontWeight: 600, margin: 0 },
    '& h3 time': { color: TextSecondary, fontWeight: 400, marginRight: 14, fontVariantNumeric: 'tabular-nums' },
    '& h3 span': { color: TextSecondary, fontWeight: 400, fontSize: 25, marginLeft: 14 },
    '& b': { fontSize: 30, fontVariantNumeric: 'tabular-nums', color: secondaryColor },
    '& p': { marginTop: 10, fontSize: 24, color: TextSecondary, fontVariantNumeric: 'tabular-nums' },
  },
  lowScore: {
    '&&': { color: accentColor },
  },
  stackedBar: {
    display: 'flex', width: '100%', height: 26, borderRadius: 2, overflow: 'hidden', gap: 2,
    '& i': { display: 'block', height: '100%' },
  },
  legend: {
    display: 'flex', flexWrap: 'wrap', gap: '12px 24px', fontSize: 23, color: TextSecondary,
    '& span': { display: 'inline-flex', alignItems: 'center', gap: 8 },
    '& i': { display: 'inline-block', width: 16, height: 16, borderRadius: 2 },
  },
  quotes: {
    '& figure + figure': { borderTop: rule, marginTop: 22, paddingTop: 22 },
    '& figcaption': { flexWrap: 'wrap', rowGap: 6 },
    '& figcaption em': { fontStyle: 'normal', color: TextSecondary, marginLeft: 'auto', fontSize: 24 },
    '& blockquote': { fontSize: 30, lineHeight: 1.65 },
  },
  reranked: {
    width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed',
    fontSize: 33, fontVariantNumeric: 'tabular-nums', textAlign: 'right',
    '& th, & td': { height: 96, padding: '0 22px', borderBottom: rule, fontWeight: 400 },
    '& thead th': { height: 65, fontSize: 27, color: TextSecondary, borderBottom: `3px solid ${secondaryColor}` },
    '& th:first-child': { width: 435, textAlign: 'left' },
    '& thead th:nth-child(2), & thead th:nth-child(3)': { width: 210 },
    '& tr > :nth-child(4)': { paddingLeft: 92, paddingRight: 70 },
    '& thead th:last-child': { width: 255, textAlign: 'center' },
    '& tbody th': { fontWeight: 600 },
  },
  remaining: {
    display: 'grid', gridTemplateColumns: '1fr 120px', alignItems: 'center',
    '& i': { height: 26, background: secondaryColor, opacity: 0.8 },
  },
  rankChange: {
    display: 'grid', gridTemplateColumns: '1fr 70px 1fr', alignItems: 'center', textAlign: 'center',
    '& span:nth-child(2)': { color: TextSecondary },
    '& strong': { fontSize: 39, fontWeight: 600 },
  },
  shift: {
    display: 'grid', width: '100%', gridTemplateColumns: '1190px 1fr', gap: 54, alignItems: 'center',
  },
  aside: {
    display: 'flex', flexDirection: 'column', gap: 30,
  },
  milestones: {
    borderTop: rule,
    '& > div': {
      display: 'grid', gridTemplateColumns: '88px 1fr', gap: 18, alignItems: 'baseline',
      padding: '18px 0', borderBottom: rule, fontSize: 25, lineHeight: 1.55, fontVariantNumeric: 'tabular-nums',
    },
    '& time': { fontWeight: 600, color: TextPrimary, fontSize: 27 },
    '& strong': { color: accentColor },
    '& em': { fontStyle: 'normal', color: secondaryColor, fontWeight: 600 },
  },
  veteran: {
    fontSize: 25, lineHeight: 1.65, color: TextSecondary,
    '& strong': { color: TextPrimary, fontWeight: 600 },
    '& b': { color: accentColor, fontWeight: 600 },
  },
  finale: {
    display: 'grid', width: '100%', gridTemplateColumns: '1fr 820px', gap: 88, alignItems: 'center',
  },
  reviewCard: {
    '& header': {
      display: 'flex', alignItems: 'baseline', gap: 18, marginBottom: 14, marginLeft: '-0.5em',
    },
    '& h3': { fontSize: 38, margin: 0 },
    '& header span': { fontSize: 25, color: TextSecondary, fontVariantNumeric: 'tabular-nums' },
    '& figcaption': {
      display: 'flex', alignItems: 'baseline', gap: 22, fontSize: 25, color: TextSecondary,
      paddingBottom: 20, marginBottom: 22, borderBottom: `3px solid ${secondaryColor}`,
    },
    '& figcaption strong': { fontSize: 28, color: TextPrimary },
    '& figcaption span': { color: accentColor, letterSpacing: 3 },
    '& figure': { margin: 0 },
    '& blockquote': { margin: 0, fontSize: 30, lineHeight: 1.75 },
    '& blockquote p + p': { marginTop: 18 },
    '& blockquote strong': { color: accentColor },
  },
  buckets: {
    '& h3': { fontSize: 32, margin: '0 0 8px' },
    '& > p': { fontSize: 24, color: TextSecondary, marginBottom: 24, fontVariantNumeric: 'tabular-nums' },
  },
  bucketList: {
    borderTop: `3px solid ${secondaryColor}`,
    '& > div': {
      display: 'grid', gridTemplateColumns: '190px 1fr 84px', alignItems: 'center', gap: 16,
      height: 54, borderBottom: rule, fontSize: 26, fontVariantNumeric: 'tabular-nums',
    },
    '& > div > span:first-child': { color: TextSecondary },
    '& b': { textAlign: 'right', fontWeight: 600 },
  },
  barCell: {
    display: 'flex', alignItems: 'center', gap: 14, height: '100%',
    '& i': { display: 'block', height: 24, borderRadius: 2 },
    '& em': { fontStyle: 'normal', fontSize: 22, color: TextSecondary, whiteSpace: 'nowrap' },
  },
});
