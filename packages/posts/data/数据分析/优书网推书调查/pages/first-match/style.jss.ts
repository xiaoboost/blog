import { BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor, secondaryColor } from '../constants';

export default createStyles({
  library: {
    position: 'relative', marginTop: 45, fontSize: 24, color: TextSecondary,
    '& label span': {
      display: 'none', position: 'absolute', bottom: 0, left: 0, right: 0, textAlign: 'center',
      fontWeight: 600, pointerEvents: 'none', color: secondaryColor,
    },
    '& label:hover span, &:not(:has(label:hover)) input:checked + span, &:not(:has(label:hover)):not(:has(input:checked)) input:focus-visible + span': {
      display: 'block',
    },
    '&:has(label:hover) $caption span:nth-child(2), &:has(input:checked) $caption span:nth-child(2), &:has(input:focus-visible) $caption span:nth-child(2)': { visibility: 'hidden' },
  },
  shelf: {
    display: 'flex',
    '@media (pointer: coarse)': { flexDirection: 'column', gap: 8 },
    '& > div': { display: 'flex', flexGrow: 1, borderBottom: `3px solid ${BorderPrimary}` },
    '& label': { flex: '1', minWidth: 0, display: 'flex', alignItems: 'flex-end', height: 84, cursor: 'pointer' },
    '& input': {
      appearance: 'none', margin: '0 1px', padding: 0, flex: '1', minWidth: 0, height: 65,
      border: 0, borderRadius: '2px 2px 0 0', background: 'currentColor', color: 'inherit',
      opacity: 0.35, cursor: 'pointer',
      maskImage: 'linear-gradient(black 9px, transparent 9px 12px, black 12px 54px, transparent 54px 57px, black 57px)',
    },
    '& input$hit': { color: accentColor, opacity: 1, height: 74 },
    '& label:hover input, & input:focus-visible, & input:checked': {
      color: secondaryColor, opacity: 1, transform: 'translateY(-9px)',
    },
  },
  hit: {},
  caption: {
    display: 'grid', gridTemplateColumns: '1fr auto 1fr', marginTop: 16,
    '& strong': { color: accentColor, textAlign: 'right' },
  },
  stars: { color: accentColor, letterSpacing: 4, whiteSpace: 'nowrap' },
  review: {
    margin: 0,
    '& figcaption': { display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'baseline', fontSize: 27, color: TextSecondary },
    '&& h3': { marginLeft: '-0.5em', fontSize: 42, color: TextPrimary },
    '& blockquote': { margin: '28px 0 0', fontSize: 33, lineHeight: 1.75 },
    '& p + p': { marginTop: 16 },
  },
  match: {
    width: '100%',
    '& figcaption': { paddingBottom: 22, borderBottom: `1px solid ${BorderPrimary}` },
    '& h3 + span': { marginRight: 'auto' },
    '& blockquote': { fontSize: 36 },
  },
  popular: {
    display: 'grid', width: '100%', gridTemplateColumns: '740px 1fr', gap: 96, alignItems: 'center',
    '& table': { width: '100%', borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', textAlign: 'left' },
    '& th, & td': { fontSize: 30, height: 61, padding: '0 18px', borderBottom: `1px solid ${BorderPrimary}` },
    '& th': { fontSize: 26, height: 54, color: TextSecondary, fontWeight: 400, borderBottom: `3px solid ${secondaryColor}` },
    '& th:first-child': { width: 172 },
    '& th:last-child, & td:last-child': { textAlign: 'right' },
    '& $stars': { fontSize: 27 },
    '& h3': { flexBasis: '100%' },
  },
  featured: { background: `${secondaryColor}18`, fontWeight: 600 },
});
