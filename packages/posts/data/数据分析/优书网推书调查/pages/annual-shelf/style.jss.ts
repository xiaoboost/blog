import { BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor, secondaryColor } from '../constants';

const colors = ['#995539', '#376566', '#54647e', '#8b7147', '#48675e', '#885358', '#3e6575', '#796450', '#466053', '#854f3e', '#5a6079', '#306566'];
const heights = [486, 471, 454, 481, 473, 448, 463, 483, 457, 469, 446, 477];

export default createStyles({
  library: {
    flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', fontVariantNumeric: 'tabular-nums',
    '& button': {
      position: 'relative', padding: 0, border: 0, background: 'none', font: 'inherit', color: 'inherit',
      cursor: 'pointer', touchAction: 'manipulation',
    },
    '& button:focus-visible': { outline: `3px solid ${secondaryColor}`, outlineOffset: 3 },
  },
  timeline: {
    position: 'relative', display: 'flex', justifyContent: 'space-between', paddingTop: 48, color: TextSecondary, fontSize: 28,
    '&::before': { content: '""', position: 'absolute', height: 3, top: 23, left: 44, right: 44, background: BorderPrimary },
    '& input': {
      position: 'absolute', zIndex: 1, top: 0, left: 36, width: 'calc(100% - 72px)', height: 48,
      margin: 0, opacity: 0, cursor: 'pointer', touchAction: 'pan-y',
    },
    '& button': {
      width: 88, paddingTop: 2,
      '&::before': {
        content: '""', position: 'absolute', left: '50%', top: -24, width: 11, height: 11, background: 'currentColor',
        borderRadius: '50%', transform: 'translate(-50%, -50%)',
      },
    },
    '& button:hover, & button[aria-pressed=true]': { color: accentColor, fontWeight: 700 },
    '& button[aria-pressed=true]::before': { width: 24, height: 24, boxShadow: `0 0 0 8px ${accentColor}25` },
    '&:has(input:focus-visible) button[aria-pressed=true]': { outline: `3px solid ${accentColor}` },
  },
  collection: {
    display: 'grid', gridTemplateColumns: '1080px 1fr', alignItems: 'center', gap: 86, paddingTop: 20,
  },
  case: {
    display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 5, height: 505, alignItems: 'end',
    borderBottom: `5px solid ${TextSecondary}`, padding: '0 8px',
    '& button': {
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between',
      borderRadius: '6px 6px 1px 1px', padding: '32px 0 14px', color: '#fffaf0',
      boxShadow: 'inset 3px 0 5px #ffffff26, inset -3px 0 5px #0000001a',
      '@media (prefers-reduced-motion: no-preference)': { transition: 'transform 160ms ease' },
      '&::before': {
        content: '""', position: 'absolute', inset: '14px 6px 58px',
        borderTop: '4px double #fff5', borderBottom: '1px solid #fff6',
      },
    },
    ...Object.fromEntries(colors.map((color, i) => [
      `& button:nth-child(${i + 1})`, { backgroundColor: color, height: heights[i] },
    ])),
    '& button:hover': { transform: 'translateY(-9px)' },
    '& button[aria-pressed=true]': {
      transform: 'translateY(-18px)',
      '&::after': {
        content: '""', position: 'absolute', bottom: -18, left: 0, right: 0, height: 7, background: accentColor,
      },
    },
    '& span': {
      writingMode: 'vertical-rl', lineHeight: 1.2, letterSpacing: '0.045em', fontWeight: 600,
      height: 342, textAlign: 'center', lineBreak: 'anywhere', textWrap: 'balance',
    },
    '& b': { lineHeight: 1.2, fontWeight: 400, fontSize: 27 },
  },
  details: {
    fontSize: 28, color: TextSecondary,
    '& [data-position]': { fontSize: 30, fontWeight: 600, color: accentColor },
    '&& h3': {
      display: 'flex', alignItems: 'center', minHeight: '2lh', margin: '16px 0 12px',
      color: TextPrimary, fontSize: 44, lineHeight: 1.36, textIndent: '-0.5em', textWrap: 'balance',
    },
  },
  count: {
    marginTop: 40, color: TextPrimary, fontSize: 31,
    '& strong': { color: accentColor, fontSize: 40 },
  },
  history: {
    display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', alignItems: 'end', height: 112, gap: 10,
    marginTop: 28, borderBottom: `2px solid ${BorderPrimary}`,
    '& span': { background: secondaryColor, opacity: 0.56 },
    '& span[data-current=true]': { background: accentColor, opacity: 1 },
  },
  axis: { display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 23 },
  leaders: {
    width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 96,
    '& ol': { listStyle: 'none', margin: 0, padding: 0 },
    '& li': {
      fontSize: 32, display: 'grid', gridTemplateColumns: '110px 1fr 210px', height: 72, alignItems: 'center',
      borderBottom: `1px solid ${BorderPrimary}`,
    },
    '& li:first-child': { borderTop: `3px solid ${secondaryColor}` },
    '& span': { color: TextSecondary, textAlign: 'right', fontSize: 29 },
    '& time': { color: TextSecondary, fontSize: 30, fontVariantNumeric: 'tabular-nums' },
    '& strong': { fontWeight: 500 },
    '& $squid strong, & $squid span': { color: accentColor, fontWeight: 600 },
  },
  squid: {},
});
