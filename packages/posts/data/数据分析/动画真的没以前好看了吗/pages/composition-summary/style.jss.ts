import { BorderPrimary, createStyles, FontBody, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor, warmColor } from '../section2-colors';

export default createStyles({
  spread: {
    flex: 1, minHeight: 0,
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 44fr) minmax(0, 56fr)',
    columnGap: 88,
    alignItems: 'center',
  },
  hero: {
    display: 'flex', flexDirection: 'column', justifyContent: 'center',
    '& h2': {
      margin: '20px 0 0',
      fontSize: 56, lineHeight: 1.32, letterSpacing: '-0.02em',
      whiteSpace: 'pre-line',
    },
  },
  rule: {
    width: 56, height: 3,
    background: accentColor,
    margin: '38px 0 32px',
  },
  narrative: {
    display: 'flex', flexDirection: 'column', gap: 20,
    fontSize: 24, lineHeight: 1.72, color: TextSecondary,
    '& p': { margin: 0 },
    '& strong': { color: TextPrimary, fontWeight: 600 },
  },
  ledgerWrap: {
    display: 'flex', flexDirection: 'column', justifyContent: 'center',
  },
  ledgerKicker: {
    margin: '0 0 18px',
    fontSize: 19, lineHeight: 1.4, letterSpacing: '0.04em',
    color: TextSecondary, fontVariantNumeric: 'tabular-nums',
  },
  ledger: {
    margin: 0, padding: 0, listStyle: 'none',
    borderBottom: `1px solid ${BorderPrimary}`,
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '176px minmax(0, 1fr)',
    columnGap: 28,
    alignItems: 'center',
    padding: '30px 0',
    borderTop: `1px solid ${BorderPrimary}`,
  },
  stat: {
    fontFamily: FontBody,
    fontSize: 48, lineHeight: 1.05, fontWeight: 600,
    letterSpacing: '-0.03em',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
  statWarm: { color: warmColor },
  statAccent: { color: accentColor },
  rowText: {
    minWidth: 0,
    '& strong': {
      display: 'block',
      fontSize: 25, lineHeight: 1.35, fontWeight: 600, color: TextPrimary,
    },
    '& p': {
      margin: '8px 0 0',
      fontSize: 21, lineHeight: 1.58, color: TextSecondary,
      fontVariantNumeric: 'tabular-nums',
    },
  },
});
