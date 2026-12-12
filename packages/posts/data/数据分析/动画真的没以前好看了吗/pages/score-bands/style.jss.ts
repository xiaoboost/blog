import { BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';

export default createStyles({
  body: {
    flex: 1, minHeight: 0,
    display: 'grid', gridTemplateColumns: 'minmax(0, 122fr) minmax(0, 45fr)', columnGap: 48,
  },
  tableWrap: { minHeight: 0 },
  table: {
    height: '100%', fontSize: 22,
    tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: '4px 4px', lineHeight: 1.2,
    '& thead th': { height: 50, padding: '8px 10px', fontSize: 22, whiteSpace: 'nowrap' },
    '& tbody th, & tbody td': { padding: 0, height: 1 },
    '& tbody th': { paddingLeft: 12, whiteSpace: 'nowrap' },
    '& tbody tr:last-child > *': { borderTop: `2px dashed ${BorderPrimary}` },
    '& $total': { textAlign: 'right', paddingRight: 12 },
  },
  year: { width: 175 },
  total: { width: 118 },
  cell: {
    display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', whiteSpace: 'nowrap',
    '& strong': { fontWeight: 600 },
    '& span': { fontSize: 18, color: TextSecondary },
  },
  insights: {
    display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 34,
    fontSize: 23, lineHeight: 1.55, color: TextPrimary,
    '& strong': { display: 'block', fontSize: 28, lineHeight: 1.35 },
    '& p': { margin: '10px 0 0' },
  },
  transition: {
    margin: '0 !important', paddingTop: 24,
    borderTop: `1px solid ${BorderPrimary}`,
    color: TextSecondary,
  },
});
