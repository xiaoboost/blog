import { createStyles, TextSecondary } from '@blog/styles/compile';
import { accentColor } from '../../pages/constants';

export default createStyles({
  layout: { display: 'flex', flexDirection: 'column' },
  lead: { marginTop: 22, color: TextSecondary, fontSize: 29, lineHeight: 1.7 },
  closing: {
    fontSize: 32, lineHeight: 1.7,
    '& strong': { color: accentColor },
  },
  note: {
    color: TextSecondary, fontSize: 23, lineHeight: 1.6,
    '$closing + &': { marginTop: 18 },
    '& a': { color: 'inherit' },
  },
});
