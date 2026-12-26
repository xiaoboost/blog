import { BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor as ochre, secondaryColor as jade } from '../constants';

const rule = '1px solid ' + BorderPrimary;
const numerals = { fontVariantNumeric: 'tabular-nums' } as const;
const columns = {
  display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'start', width: '100%',
  '& > *': { minWidth: 0 },
  '& > :first-child': { paddingRight: 58 },
  '& > :last-child': { paddingLeft: 58, borderLeft: rule },
} as const;
const muted = { color: TextSecondary, fontSize: 26, fontWeight: 400 } as const;

export default createStyles({
  rereads: {
    width: '100%',
    '& figure': {
      display: 'grid', gridTemplateColumns: '368px 1fr', columnGap: 54, alignItems: 'center', padding: '26px 0',
    },
    '& figure + figure': { borderTop: rule },
    '& figure figcaption': { display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '12px 24px', alignItems: 'center' },
    '& figcaption b': { gridColumn: '1 / -1', fontSize: 34 },
    '& figure blockquote': { margin: 0, lineHeight: 1.6 },
    '& p + p': { marginTop: 12 },
  },
  revisit: { ...columns, gridTemplateColumns: '49% 51%', alignItems: 'center' },
  reactions: {
    width: '100%', borderSpacing: 0, fontSize: 30, textAlign: 'right', ...numerals,
    '& th, & td': { padding: '18px 12px' },
    '& th': { fontWeight: 500 },
    '& thead th': { color: TextSecondary, fontSize: 27, paddingBlock: 15, whiteSpace: 'nowrap' },
    '& thead tr:first-child th:last-child': { textAlign: 'center', borderBottom: rule },
    '& tr > :first-child': { textAlign: 'left', paddingLeft: 0, paddingRight: 26, borderRight: rule },
    '& tbody th, & tbody td': { borderTop: rule },
    '& small': { ...muted, float: 'right', margin: '4px 0 0 14px' },
  },
  wonOver: {
    background: `color-mix(in srgb, ${jade} 17%, transparent)`, fontWeight: 700,
  },
  pair: {
    '& > figure + figure': { paddingTop: 34, marginTop: 34, borderTop: rule },
    '& figure blockquote': { lineHeight: 1.65, whiteSpace: 'pre-line' },
    '& figure figcaption': { gap: 16 },
    '& figcaption time': { marginLeft: 'auto' },
  },
  columns: {
    ...columns,
    '&& h3': { fontSize: 37, margin: '0 0 19px -.5em' },
    '& figure blockquote': { marginTop: 24, lineHeight: 1.63 },
    '& blockquote p + p': { marginTop: 14 },
  },
  reasons: { gridTemplateColumns: '57% 43%' },
  aside: { marginTop: 30, fontSize: 29, lineHeight: 1.65, color: TextSecondary, textWrap: 'balance' },
  years: {
    width: '100%',
    '& figure': { display: 'grid', gridTemplateColumns: '435px 1fr', gap: 44, padding: '32px 0' },
    '& figure + figure': { borderTop: rule },
    '& figure figcaption': {
      display: 'grid', justifyContent: 'start', alignSelf: 'start', alignItems: 'center', gap: '12px 22px',
      '& span:last-of-type': { gridColumn: '1/-1', gridRow: 2, color: TextPrimary, marginLeft: '-.5em', fontSize: 37, fontWeight: 600 },
      '& b': { fontSize: 25, color: TextSecondary, fontWeight: 400 },
      '& time': {
        gridColumn: '1 / -1', gridRow: 1, color: `color-mix(in srgb, ${jade} 65%, ${TextPrimary})`,
        fontSize: 29, ...numerals,
      },
    },
    '& figure blockquote': { lineHeight: 1.62, margin: 0 },
    '& blockquote p': { textWrap: 'balance' },
    '& blockquote p + p': { marginTop: 13 },
  },
  prodigy: {
    '&& figure': { alignItems: 'center', padding: '35px 0' },
    '&& figure figcaption': { gridTemplateColumns: 'auto auto', gap: '8px 22px', alignSelf: 'center' },
    '&& figure figcaption time': { gridRow: 3, fontSize: 26 },
    '&& figure figcaption b': { fontSize: 29, color: TextPrimary, fontWeight: 600 },
  },
  declared: { width: '100%' },
  shares: { ...numerals, marginBottom: 36 },
  legend: {
    display: 'grid', gridTemplateColumns: '370px repeat(4, max-content) 1fr', gap: '0 42px', ...muted, marginBottom: 22,
    '& span': { display: 'flex', alignItems: 'center', gap: 10 },
    '& span:last-child': { justifySelf: 'end', fontSize: 24 },
    '& i': { width: 20, height: 20, display: 'block', background: ochre },
    '& span:nth-child(4) i': { background: 'color-mix(in srgb, currentColor 32%, transparent)' },
    '& span:nth-child(5) i': { background: jade },
  },
  ratingRow: {
    display: 'grid', gridTemplateColumns: '370px 1fr', gap: 42, alignItems: 'center', marginTop: 18, fontSize: 31,
    '& > div:first-child': { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' },
    '& small': muted,
  },
  bar: {
    display: 'flex', fontSize: 31, fontWeight: 600, lineHeight: 1.3, textAlign: 'center',
    '& span': { flexBasis: 0, padding: '9px 0 13px', background: 'color-mix(in srgb, currentColor 10%, transparent)' },
    '& span small': { display: 'block', color: TextPrimary, fontSize: 24 },
    '& span:first-child': { background: `color-mix(in srgb, ${ochre} 31%, transparent)`, boxShadow: `inset 0 -5px ${ochre}` },
    '& span:last-child': { background: `color-mix(in srgb, ${jade} 32%, transparent)`, boxShadow: `inset 0 -5px ${jade}` },
  },
  shortPair: {
    ...columns, borderTop: rule, paddingTop: 36,
    '& figure figcaption': { gap: 14 },
    '& figcaption time': { marginLeft: 'auto' },
  },
  follow: {
    width: '100%', ...numerals,
    '&& h3': { fontSize: 37, marginBottom: 14 },
    '& > p': { fontSize: 28, color: TextSecondary, lineHeight: 1.6, marginBottom: 26 },
  },
  comparisons: {
    ...columns, borderTop: rule, paddingTop: 24,
    '& h4': { display: 'flex', alignItems: 'baseline', gap: 22, margin: 0, fontSize: 34, fontWeight: 600 },
    '& small': muted,
  },
  highShare: {
    marginTop: 22,
    '& > div:first-child': { display: 'flex', alignItems: 'baseline', gap: 22, fontSize: 30 },
    '& small': { marginLeft: 'auto' },
    '& b': { fontWeight: 600, fontSize: 37, minWidth: 114, textAlign: 'right' },
    '& > div:last-child': { marginTop: 12, height: 22, background: 'color-mix(in srgb, currentColor 7%, transparent)' },
    '& i': { display: 'block', height: '100%', background: jade },
    '&:last-child i': { background: 'color-mix(in srgb, currentColor 36%, transparent)' },
  },
});
