import { createStyles, TextSecondary } from '@blog/styles/compile';
import { accentColor } from '../shared.jss';

export default createStyles({
  cover: {
    textAlign: 'center',
    '&::before': { content: '""', display: 'block', width: 76, height: 4, margin: '0 auto 42px', background: accentColor },
    '& h1': { margin: 0, fontSize: 124, lineHeight: 1.2, letterSpacing: '-.035em' },
  },
  lead: { margin: '40px 0 0', fontSize: 33, lineHeight: 1.9, color: TextSecondary },
});
