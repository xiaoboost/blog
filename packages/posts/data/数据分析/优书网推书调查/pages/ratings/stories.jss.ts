import { BorderPrimary, createStyles, TextSecondary } from '@blog/styles/compile';
import { accentColor, secondaryColor } from '../constants';

export default createStyles({
  story: {
    display: 'grid', width: '100%', gridTemplateColumns: '1fr 864px', gap: 56, alignItems: 'center',
    fontSize: 32, lineHeight: 1.7,
    '&& h3': { fontSize: 40, margin: '0 0 32px -0.5em', lineHeight: 1.4 },
    '& h3 span': { marginLeft: 18, fontSize: 27, fontWeight: 400, color: TextSecondary },
    '& h3 b': { marginLeft: 24, fontSize: 30, color: accentColor },
    '& p + p, & blockquote + p': { marginTop: 24 },
    '& a, & a:visited': {
      color: 'inherit', textDecoration: 'underline dotted', textDecorationColor: TextSecondary, textUnderlineOffset: 7,
    },
    '& a:hover': { color: secondaryColor },
    '& figure + figure': { borderTop: `1px solid ${BorderPrimary}`, marginTop: 26, paddingTop: 26 },
    '& figcaption': { lineHeight: 1.4 },
    '& figure blockquote': { whiteSpace: 'pre-line' },
  },
  passage: {
    margin: '24px 0 0 -0.5em', color: secondaryColor, fontWeight: 500,
  },
});
