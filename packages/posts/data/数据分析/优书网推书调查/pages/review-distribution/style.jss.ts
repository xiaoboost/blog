import { BorderPrimary, createStyles } from '@blog/styles/compile';

export default createStyles({
  table: {
    '&&': { fontSize: 30 },
    '&& th, && td': { padding: '36px 20px' },
    '&& th:first-child': { paddingLeft: 0, whiteSpace: 'nowrap' },
    '&& th:last-child, && td:last-child': { paddingRight: 0, textAlign: 'right' },
    '& tbody tr': { borderBottom: `1px solid ${BorderPrimary}` },
  },
  share: {
    display: 'grid', gridTemplateColumns: '134px 1fr 94px', gap: 24, alignItems: 'center',
    textAlign: 'right', minWidth: 500,
    '& > div': { background: BorderPrimary, borderRadius: 3 },
    '& > div > div': { height: 20, borderRadius: 3 },
  },
  callout: {
    fontSize: 30, lineHeight: 1.75,
    '& p': { marginTop: 10 },
    '& strong': { fontSize: 38 },
  },
});
