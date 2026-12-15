import { BorderPrimary, createStyles, FontBody, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor } from '../section2-colors';

export default createStyles({
  spread: {
    flex: 1, minHeight: 0,
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 43fr) minmax(0, 57fr)',
    columnGap: 88,
    alignItems: 'center',
  },
  hero: {
    display: 'flex', flexDirection: 'column', justifyContent: 'center',
    '& h2': {
      margin: '20px 0 0',
      fontSize: 54, lineHeight: 1.34, letterSpacing: '-0.02em',
      whiteSpace: 'pre-line',
    },
  },
  rule: {
    width: 56, height: 3,
    background: accentColor,
    margin: '36px 0 30px',
  },
  narrative: {
    display: 'flex', flexDirection: 'column', gap: 22,
    fontSize: 24, lineHeight: 1.72, color: TextSecondary,
    '& p': { margin: 0 },
    '& strong': { color: TextPrimary, fontWeight: 600 },
  },
  layersWrap: {
    display: 'flex', flexDirection: 'column', justifyContent: 'center',
  },
  kicker: {
    margin: '0 0 18px',
    fontSize: 20, lineHeight: 1.4, letterSpacing: '0.02em',
    color: TextSecondary,
  },
  layers: {
    margin: 0, padding: 0, listStyle: 'none',
    borderBottom: `1px solid ${BorderPrimary}`,
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '156px minmax(0, 1fr)',
    columnGap: 28,
    alignItems: 'start',
    padding: '30px 0',
    borderTop: `1px solid ${BorderPrimary}`,
  },
  badge: {
    display: 'flex', flexDirection: 'column', gap: 6,
    paddingTop: 2,
  },
  layerTag: {
    fontFamily: FontBody,
    fontSize: 27, lineHeight: 1.2, fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
  layerSub: {
    fontSize: 19, lineHeight: 1.35, color: TextSecondary,
  },
  rowText: {
    minWidth: 0,
    '& > strong': {
      display: 'block',
      fontSize: 26, lineHeight: 1.35, fontWeight: 600, color: TextPrimary,
    },
    '& p': {
      margin: '10px 0 0',
      fontSize: 22, lineHeight: 1.62, color: TextSecondary,
    },
    '& p strong': {
      color: TextPrimary, fontWeight: 600,
    },
  },
});
