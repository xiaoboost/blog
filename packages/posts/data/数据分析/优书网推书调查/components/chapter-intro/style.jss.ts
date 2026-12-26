import { createStyles, TextSecondary } from '@blog/styles/compile';
import { accentColor } from '../../pages/constants';

export default createStyles({
  chapter: {
    paddingBottom: 40,
    '&& h2': { margin: '30px 0 44px', fontSize: 108, lineHeight: 1.25, letterSpacing: '-.025em' },
  },
  label: {
    display: 'flex', alignItems: 'center', gap: 28,
    '&::after': { content: '""', width: 76, height: 4, background: accentColor },
  },
  description: {
    maxWidth: 1450, fontSize: 34, lineHeight: 1.75, color: TextSecondary,
    '& p': { margin: 0 },
  },
});
