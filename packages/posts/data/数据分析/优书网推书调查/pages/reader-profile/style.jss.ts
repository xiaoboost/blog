import { BorderPrimary, createStyles, TextSecondary } from '@blog/styles/compile';
import { accentColor } from '../constants';

export default createStyles({
  activity: { marginTop: 18, fontSize: 26, color: TextSecondary },
  story: {
    fontSize: 32, lineHeight: 1.8, textAlign: 'justify',
    '& p + p': { marginTop: 22 },
    '& strong': { color: accentColor, fontSize: 36, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  },
  openings: {
    fontSize: 31, lineHeight: 1.65,
    '& p': { marginBottom: 22 },
    '& figure': {
      display: 'grid', gridTemplateColumns: '530px 1fr', gap: 70, alignItems: 'center',
      margin: 0, padding: '13px 0', borderTop: `1px solid ${BorderPrimary}`,
    },
    '& figcaption': { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginLeft: '-0.5em' },
    '& span': { color: accentColor, fontSize: 25, letterSpacing: 3 },
    '& blockquote': { margin: 0, fontSize: 33 },
  },
});
