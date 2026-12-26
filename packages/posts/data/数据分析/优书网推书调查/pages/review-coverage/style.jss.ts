import { BorderPrimary, createStyles, TextSecondary } from '@blog/styles/compile';

export default createStyles({
  ranking: {
    '& h3': { paddingBottom: 20, borderBottom: '3px solid' },
    '& ol': { padding: 0, margin: 0, listStyle: 'none', fontVariantNumeric: 'tabular-nums' },
    '& li': {
      display: 'grid', alignItems: 'baseline', gridTemplateColumns: '50px 1fr auto',
      fontSize: 30, padding: '21px 0', borderBottom: `1px solid ${BorderPrimary}`,
    },
    '& li:first-child, & li span:first-child': { fontWeight: 600 },
    '& li span:last-child': { color: TextSecondary, fontSize: 26, fontWeight: 400 },
  },
  prompt: {
    '& p': { fontSize: 30, lineHeight: 1.65 },
    '& p + p': { marginTop: 10 },
  },
});
