import { createStyles, TextSecondary } from '@blog/styles/compile';
import { accentColor } from '../constants';

export default createStyles({
  cover: {
    textAlign: 'center',
    '&::before': { content: '""', display: 'block', width: 76, height: 4, margin: '0 auto 42px', background: accentColor },
    '& h1': { margin: 0, fontSize: 104, lineHeight: 1.25, letterSpacing: '-.035em' },
  },
  lead: {
    paddingTop: 40, fontSize: 33, lineHeight: 1.75, color: TextSecondary,
    '& p + p': { marginTop: 24 },
    '& strong': { color: accentColor, fontWeight: 600 },
  },
});
