import { BorderPrimary, createStyles, FontBody } from '@blog/styles/compile';

export default createStyles({
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontFamily: FontBody,
    fontSize: 26,
    fontVariantNumeric: 'tabular-nums',
    '& th, & td': { padding: '10px 16px', textAlign: 'left', verticalAlign: 'middle' },
    '& thead th': { fontWeight: 600, borderBottom: `2px solid ${BorderPrimary}` },
    '& tbody th': { fontWeight: 500 },
  },
});
