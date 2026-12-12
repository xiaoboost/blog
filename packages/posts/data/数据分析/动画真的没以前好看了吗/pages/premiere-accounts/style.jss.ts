import { BorderPrimary, createStyles, TextSecondary } from '@blog/styles/compile';

export default createStyles({
  comparison: { display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 88, minWidth: 0 },
  table: {
    width: '100%', borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', textAlign: 'right',
    '& caption': { textAlign: 'left', fontSize: 32, fontWeight: 600, marginBottom: 14 },
    '& th, & td': { padding: '16px 12px', borderBottom: `1px solid ${BorderPrimary}` },
    '& thead th': { fontSize: 23, fontWeight: 500, color: TextSecondary },
    '& th:first-child': { textAlign: 'left', paddingLeft: 0 },
    '& tbody th': { fontSize: 26, fontWeight: 600 },
    '& td': { fontSize: 44, lineHeight: 1.2, fontWeight: 600 },
    '& small': { display: 'block', marginTop: 8, fontSize: 21, color: TextSecondary, fontWeight: 400 },
  },
  distribution: {
    margin: 0,
    '& figcaption': { fontSize: 28, fontWeight: 600, marginBottom: 18 },
  },
  bands: {
    display: 'flex', gap: 4, listStyle: 'none', margin: 0, padding: 0, fontVariantNumeric: 'tabular-nums',
    '& li': { flexBasis: 0, borderTop: '18px solid', paddingTop: 12, textAlign: 'center' },
    '& span': { display: 'block', fontSize: 22, marginBottom: 6 },
    '& strong': { fontSize: 30 },
    '& small': { color: TextSecondary, fontSize: 21, marginLeft: 8 },
  },
});
