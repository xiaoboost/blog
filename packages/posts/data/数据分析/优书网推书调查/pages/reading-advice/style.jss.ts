import { BorderPrimary, createStyles, TextSecondary } from '@blog/styles/compile';
import { accentColor } from '../constants';

export default createStyles({
  reviews: {
    width: '100%',
    '& figure': {
      display: 'grid', gridTemplateColumns: '410px 1fr', gap: 68, alignItems: 'center',
      margin: 0, padding: '35px 0', borderBottom: `1px solid ${BorderPrimary}`,
    },
    '& figure:first-child': { borderTop: `1px solid ${BorderPrimary}` },
    '&& h3': { margin: '0 0 14px -0.5em' },
    '& time': { color: TextSecondary, fontSize: 25, fontVariantNumeric: 'tabular-nums' },
    '& span': { marginLeft: 32, color: accentColor, fontSize: 26, letterSpacing: 3 },
    '& blockquote': { margin: 0, lineHeight: 1.7, fontSize: 33, textWrap: 'balance' },
  },
  question: { fontSize: 35 },
});
