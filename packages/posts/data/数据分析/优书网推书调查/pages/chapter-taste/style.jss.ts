import { BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor as ochre, secondaryColor as jade } from '../constants';

const rule = '1px solid ' + BorderPrimary;
const heavyJade = '3px solid ' + jade;
const paper = 'color-mix(in srgb, ' + ochre + ' 7%, transparent)';
const tint = 'color-mix(in srgb, ' + jade + ' 10%, transparent)';
const columns = {
  width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', columnGap: 88,
  fontSize: 31, lineHeight: 1.64,
} as const;

export default createStyles({
  stars: {
    color: ochre, whiteSpace: 'nowrap', letterSpacing: 3, fontSize: 27, lineHeight: 1,
    '& i': { color: TextPrimary, fontStyle: 'normal', opacity: 0.14 },
  },
  starStrip: {
    display: 'flex', width: '100%', height: 17, borderRadius: 2, overflow: 'hidden', gap: 0,
    '& i': { display: 'block', height: '100%' },
  },
  legend: {
    display: 'flex', flexWrap: 'wrap', gap: '8px 26px', fontSize: 23, color: TextSecondary, marginBottom: 16,
    '& span': { display: 'inline-flex', alignItems: 'center', gap: 7 },
    '& i': { display: 'inline-block', width: 16, height: 16, borderRadius: 2 },
  },
  quote: {
    margin: 0, minWidth: 0,
    '& figcaption': {
      display: 'flex', alignItems: 'center', gap: 16, color: TextSecondary, fontSize: 24, lineHeight: 1.45,
      '& b': { color: TextPrimary, fontSize: 29, fontWeight: 600 },
      '& time': { fontVariantNumeric: 'tabular-nums', fontSize: 23 },
    },
    '& blockquote': { margin: '14px 0 0', fontSize: 34, lineHeight: 1.68, whiteSpace: 'pre-line', overflowWrap: 'anywhere' },
    '& strong': { fontWeight: 600, color: ochre },
  },
  stack: {
    minWidth: 0, fontSize: 31, lineHeight: 1.64,
    '& > * + *': { marginTop: 34 },
    '& > figure + figure': { paddingTop: 34, borderTop: rule },
    '& p strong': { color: ochre },
    '& h3': { fontSize: 38, marginLeft: '-0.5em' },
    '& h3 + $aside': { marginTop: 6 },
  },
  aside: { color: TextSecondary, fontSize: 26, lineHeight: 1.6 },
  duet: {
    ...columns, alignItems: 'start', columnGap: 0,
    '& > :first-child': { paddingRight: 60 },
    '& > :last-child': { paddingLeft: 60, borderLeft: rule },
    '& figcaption': { marginBottom: 28 },
    '& > :first-child, & > :last-child': { minWidth: 0 },
  },
  lingao: {
    width: '100%',
    '& $duet figcaption': { marginBottom: 16 },
    '& $duet blockquote': { lineHeight: 1.58 },
    '& > figure': {
      marginTop: 32, borderTop: rule, paddingTop: 24,
      display: 'flex', alignItems: 'center', gap: 56,
      '& blockquote': { margin: 0 },
    },
  },

  // 华娱 232 本书重合最多的五位书友 + 静静的看书对照
  huayuGrid: {
    display: 'grid', width: '100%', gridTemplateColumns: '1.16fr 0.84fr', columnGap: 72, alignItems: 'center',
    fontVariantNumeric: 'tabular-nums',
  },
  huayuTable: {
    width: '100%', minWidth: 0,
    '& $legend': { marginBottom: 14 },
  },
  huayuHead: {
    display: 'grid', gridTemplateColumns: '1fr 104px 380px', columnGap: 20, alignItems: 'center',
    padding: '0 8px 10px', fontSize: 23, color: TextSecondary, borderBottom: heavyJade,
    '& > :nth-child(2)': { textAlign: 'center', whiteSpace: 'nowrap' },
  },
  huayuRow: {
    display: 'grid', gridTemplateColumns: '1fr 104px 380px', columnGap: 20, alignItems: 'center',
    padding: '10px 8px', borderBottom: rule,
    '& > div:first-child': {
      minWidth: 0,
      '& b': { display: 'block', fontSize: 26, fontWeight: 600, lineHeight: 1.3 },
      '& small': {
        display: 'block', marginTop: 4, fontSize: 20, color: TextSecondary, lineHeight: 1.35,
      },
    },
    '& > strong': { textAlign: 'center', fontSize: 27, fontWeight: 600, color: jade, whiteSpace: 'nowrap' },
    '& > span': { textAlign: 'center', fontSize: 22, color: TextSecondary },
    '& $starStrip': { height: 14, marginTop: 7 },
  },
  huayuMeta: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 21, color: TextSecondary,
    '& b': { fontSize: 22, fontWeight: 600, color: TextPrimary },
  },
  huayuRef: {
    marginTop: 10, background: paper, borderTop: rule, borderBottom: rule,
    '& $huayuMeta b': { color: ochre },
  },
  huayuAside: {
    minWidth: 0, borderLeft: rule, paddingLeft: 56, fontSize: 30, lineHeight: 1.64,
    '&& h3': { fontSize: 34, fontWeight: 600, marginBottom: 18 },
    '& > p + p': { marginTop: 18 },
    '& > figure': { marginTop: 24, paddingTop: 24, borderTop: rule },
    '& > figure + p': { marginTop: 20 },
    '& p strong': { color: ochre },
  },

  // 两张散点图都以均星为横轴，右侧条目按各自总数归一。
  withLink: {
    display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 36,
    '& a': {
      color: jade, whiteSpace: 'nowrap', fontSize: 24,
      textDecoration: 'underline', textUnderlineOffset: '0.25em',
      '&:hover': { color: ochre },
    },
  },
  archGrid: {
    display: 'grid', width: '100%', gridTemplateColumns: '990px 1fr', gap: 48, alignItems: 'center',
    fontVariantNumeric: 'tabular-nums',
    '& canvas': { display: 'block', width: '100%', height: 'auto' },
  },
  markHead: {
    display: 'grid', gridTemplateColumns: '1fr 116px 92px 100px', textAlign: 'right',
    padding: '0 10px 9px', color: TextSecondary, fontSize: 23, borderBottom: heavyJade,
    '& span:first-child': { textAlign: 'left' },
  },
  markRow: {
    width: '100%', display: 'grid', gridTemplateColumns: '1fr 116px 92px 100px', textAlign: 'right',
    padding: '9px 10px 10px', fontSize: 26, borderBottom: rule, rowGap: 6,
    '& > span:first-child': { textAlign: 'left', fontWeight: 600 },
    '& $starStrip': { gridColumn: '1/-1', height: 13, gap: 0 },
  },
  threeGrid: { ...columns, gridTemplateColumns: '1020px 1fr', columnGap: 64 },
  cross: {
    borderCollapse: 'collapse', fontSize: 28, lineHeight: 1.5, width: '100%',
    '& th, & td': { borderBottom: rule, textAlign: 'center', padding: '21px 5px' },
    '& th': { fontWeight: 500 },
    '& thead th': { fontSize: 26, borderBottom: heavyJade, color: TextSecondary },
    '& th:first-child': { textAlign: 'left', paddingLeft: 15 },
    '& tr > :last-child': { background: tint },
  },
  missing: { fontSize: 24, color: TextSecondary },
  chicagoPanel: {
    minWidth: 0, fontVariantNumeric: 'tabular-nums',
    '& p': {
      marginTop: 22, paddingTop: 18, borderTop: rule, fontSize: 26, lineHeight: 1.65, color: TextSecondary,
      '& strong': { color: ochre, fontWeight: 600 },
    },
  },
  chicagoHead: {
    display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', paddingBottom: 12, borderBottom: heavyJade,
    '& b': { fontSize: 28, fontWeight: 600, marginLeft: '-0.5em' },
    '& span': { fontSize: 23, color: TextSecondary },
  },
  miniHist: {
    height: 300, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10,
    alignItems: 'end', textAlign: 'center', marginTop: 14,
    '& > div': { display: 'flex', flexDirection: 'column', alignItems: 'center' },
    '& b': { fontSize: 24, fontWeight: 600, marginBottom: 8 },
    '& i': { display: 'block', width: '74%', borderRadius: '3px 3px 0 0' },
    '& span': { width: '100%', borderTop: rule, paddingTop: 9, fontSize: 22, color: TextPrimary },
    '& small': { fontSize: 19, color: TextSecondary, marginTop: 2 },
  },
  opinionMatrix: {
    width: '100%', fontVariantNumeric: 'tabular-nums',
  },
  matrixMeta: {
    display: 'flex', justifyContent: 'flex-end', alignItems: 'center',
    fontSize: 22, color: TextSecondary, marginBottom: 12,
  },
  heatScale: {
    display: 'inline-flex', alignItems: 'center', gap: 16,
  },
  heatSwatch: {
    display: 'inline-flex', alignItems: 'center', gap: 3,
    '& i': { display: 'inline-block', width: 16, height: 16, borderRadius: 2, border: rule },
    '& b': { fontWeight: 500, marginLeft: 3, color: TextPrimary, fontSize: 21 },
  },
  matrixHead: {
    display: 'grid', gridTemplateColumns: '156px 364px 1fr 1fr', columnGap: 24, alignItems: 'end',
    paddingBottom: 10, borderBottom: rule,
    '& > span': { fontSize: 23, color: TextSecondary, paddingBottom: 4 },
  },
  matrixOverallHead: {
    display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'baseline', gap: 10,
    paddingBottom: 4, fontSize: 22, color: TextSecondary,
    '& b': { fontSize: 23, fontWeight: 600 },
    '& b:first-child': { textAlign: 'right', color: ochre },
    '& b:last-child': { textAlign: 'left', color: jade },
  },
  matrixStarGroup: {
    '& > b': {
      display: 'block', textAlign: 'center', fontSize: 24, fontWeight: 600,
      paddingBottom: 6, marginBottom: 6,
    },
    '&[data-tone=neg] > b': { color: ochre, borderBottom: '3px solid ' + ochre },
    '&[data-tone=pos] > b': { color: jade, borderBottom: heavyJade },
    '& > div': {
      display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, textAlign: 'center',
      fontSize: 21, color: TextSecondary,
    },
  },
  matrixRow: {
    display: 'grid', gridTemplateColumns: '156px 364px 1fr 1fr', columnGap: 24, alignItems: 'center',
    height: 48, borderBottom: rule,
    '&[data-before-split=true]': { borderBottom: 'none' },
    '&[data-split=true]': {
      borderTop: '2px dashed ' + BorderPrimary, marginTop: 8, paddingTop: 8, height: 56,
    },
  },
  matrixName: {
    fontSize: 25, fontWeight: 500, whiteSpace: 'nowrap',
  },
  matrixButterfly: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', height: '100%',
    '& > div': {
      display: 'flex', alignItems: 'center', gap: 7, height: '100%', paddingRight: 68,
      '& i': { display: 'block', height: 19, background: jade, borderRadius: '0 2px 2px 0' },
      '& b': { fontWeight: 500, fontSize: 20, color: TextSecondary, marginRight: -68, whiteSpace: 'nowrap' },
    },
    '& > div:first-child': {
      flexDirection: 'row-reverse', paddingLeft: 68, paddingRight: 0, borderRight: rule,
      '& i': { background: ochre, borderRadius: '2px 0 0 2px' },
      '& b': { marginLeft: -68, marginRight: 0 },
    },
  },
  matrixHeat: {
    display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, height: '100%', paddingBlock: 4, boxSizing: 'border-box',
    '& span': {
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      borderRadius: 3, fontSize: 21, fontWeight: 500, color: TextPrimary,
      '&[data-dim=true]': { color: TextSecondary, opacity: 0.55, fontWeight: 400 },
      '&[data-strong=true]': { fontWeight: 700 },
    },
  },
  historyGrid: {
    ...columns, alignItems: 'start', columnGap: 78,
    '& figure': { minHeight: 156 },
  },
  history: {
    borderTop: rule, paddingTop: 24,
    '&& h3': { fontSize: 32, fontWeight: 600, marginBottom: 17 },
    '& svg': { display: 'block', width: '100%', fontSize: 24, fill: 'currentColor', fontVariantNumeric: 'tabular-nums' },
  },
  // P51–52
  readerOpinions: {
    ...columns, gridTemplateColumns: '980px 1fr', columnGap: 92,
  },
  readerChart: {
    width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: 27, fontVariantNumeric: 'tabular-nums',
    '& th, & td': { padding: 0, fontWeight: 400, textAlign: 'center', whiteSpace: 'nowrap' },
    '& thead th': { fontSize: 25, fontWeight: 600, paddingBottom: 11, borderBottom: heavyJade },
    '& thead th:first-child': { width: 475, textAlign: 'right', color: ochre },
    '& thead th:nth-child(2)': { width: 171 },
    '& thead th:nth-child(3)': { width: 155, textAlign: 'left', color: jade },
    '& tr > :last-child': { textAlign: 'right' },
    '& tbody tr': { height: 52, borderBottom: rule },
    '& tbody th': { fontWeight: 500 },
  },
  opinionBar: {
    display: 'flex', gap: 10, alignItems: 'center',
    '& i': { height: 21, background: jade, flexShrink: 0 },
    'td:first-child &': { flexDirection: 'row-reverse' },
    'td:first-child & i': { background: ochre },
  },
  towerReview: {
    fontSize: 33, lineHeight: 1.7,
    '& strong': { color: ochre, fontWeight: 600 },
    '& figure': { margin: '40px 0 0', paddingTop: 33, borderTop: rule },
    '& figcaption': { display: 'flex', alignItems: 'center', columnGap: 18, marginLeft: '-.5em', fontWeight: 600 },
    '& blockquote': { margin: '20px 0 0', textWrap: 'balance' },
    '& blockquote p + p': { marginTop: 20 },
  },
  slackerReviews: {
    width: '100%',
    '& figure': { display: 'grid', gridTemplateColumns: '480px 1fr', alignItems: 'center', gap: 62, padding: '34px 0', margin: 0 },
    '& figure + figure': { borderTop: rule },
    '&& h3': { fontSize: 36, margin: '0 0 13px -.5em', whiteSpace: 'nowrap' },
    '& time': { marginLeft: 24, fontSize: 24, color: TextSecondary, fontVariantNumeric: 'tabular-nums' },
    '& blockquote': { margin: 0, fontSize: 36, lineHeight: 1.65, whiteSpace: 'pre-line' },
  },

  // P49
  boredom: {
    ...columns, gridTemplateColumns: 'minmax(0, 1fr) 545px', columnGap: 46,
  },
  quitExamples: {
    minWidth: 0, paddingLeft: 48, borderLeft: rule,
    '& > div + div': { marginTop: 30, paddingTop: 28, borderTop: rule },
    '&& h3': { marginBottom: 12, fontSize: 35 },
    '&& figcaption': { marginBottom: 12, whiteSpace: 'nowrap', gap: 13 },
    '&& blockquote': { marginTop: 12, lineHeight: 1.58 },
  },
  boredomChart: {
    minWidth: 0,
    '& $legend': { gap: 46, margin: '0 0 8px 62px', fontSize: 26 },
    '& svg': { display: 'block', width: '100%', fontSize: 23, fill: 'currentColor', fontVariantNumeric: 'tabular-nums' },
  },
  bookPassage: {
    minWidth: 0,
    '&& h3': {
      display: 'flex', gap: 12, alignItems: 'baseline', margin: '0 0 25px -0.5em', fontSize: 38,
      '& span': { fontSize: 25, color: TextSecondary, fontWeight: 400 },
    },
    '& figcaption': { marginBottom: 24 },
    '& blockquote p + p': { marginTop: 28 },
  },

  // P50
  periods: { width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 62 },
  periodTable: {
    width: '100%', borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', fontSize: 26,
    '& caption': { textAlign: 'left', paddingBottom: 16, fontSize: 34, fontWeight: 600 },
    '& th, & td': { padding: '0 7px', textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 400 },
    '& tr th:first-child': { paddingLeft: 0, textAlign: 'left' },
    '& thead th': { fontSize: 22, height: 60, borderBottom: heavyJade, color: TextSecondary },
    '& tbody tr': { height: 79, borderBottom: rule },
    '& tbody th': { fontWeight: 500, fontSize: 25 },
    '& tr > :last-child': { paddingRight: 0, width: 214 },
    '& tbody td:last-child': { paddingLeft: 20 },
  },
  delta: {
    display: 'flex', gap: 10, alignItems: 'center',
    '& b': { minWidth: 71, fontWeight: 600, fontSize: 25 },
    '& span': { position: 'relative', height: 78, flexGrow: 1, display: 'flex', alignItems: 'center' },
    '& span::before': { content: '""', position: 'absolute', left: '50%', top: 0, height: '100%', borderLeft: '1px solid ' + TextSecondary },
    '& i': { position: 'absolute', height: 23, background: 'currentColor' },
  },
});
