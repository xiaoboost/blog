import { BorderPrimary, createStyles, TextSecondary } from '@blog/styles/compile';

export default createStyles({
  columns: {
    flex: 1, minHeight: 0, display: 'grid', alignItems: 'center',
    gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr)', columnGap: 72,
  },
  evidence: {
    minWidth: 0, display: 'flex', flexDirection: 'column', gap: 25,
    '& h3': { margin: 0, fontSize: 30 },
    '& p': { fontSize: 24, lineHeight: 1.55, margin: 0 },
  },
  table: {
    '&&': { fontSize: 24, whiteSpace: 'nowrap' },
    '&& th, && td': { padding: '14px 8px', borderBottom: `1px solid ${BorderPrimary}` },
    '&& td, && thead th:not(:first-child)': { textAlign: 'right' },
    '& small': { display: 'block', fontSize: 20, fontWeight: 400, color: TextSecondary, marginTop: 5 },
  },
  comparison: {
    display: 'grid', gridTemplateColumns: '134px 170px', gap: 14, alignItems: 'center', justifyContent: 'end',
  },
  bars: {
    display: 'grid', gap: 4, gridTemplateColumns: '100%',
    '& i': { height: 10, borderRadius: 2 },
  },
  quotes: {
    display: 'flex', flexDirection: 'column', gap: 28,
    '& blockquote': { fontSize: 25, lineHeight: 1.5, textWrap: 'pretty' },
    '& cite': { fontSize: 21 },
    '& h3': { fontSize: 30, margin: 0 },
  },
  bottom: {
    borderTop: `1px solid ${BorderPrimary}`, paddingTop: 22,
    fontSize: 25, lineHeight: 1.55, margin: 0,
  },
});
