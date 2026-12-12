import { BgSecondary, BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor, warmColor } from './section2-colors';

export default createStyles({
  quoteGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 22,
    flex: 1,
    minHeight: 0,
  },
  quoteCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    padding: '18px 22px',
    border: `1px solid ${BorderPrimary}`,
    borderRadius: 10,
    backgroundColor: BgSecondary,
    minHeight: 0,
  },
  quoteHead: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
    '& strong': { fontSize: 25, lineHeight: 1.3, color: TextPrimary },
    '& span': { fontSize: 18, fontWeight: 600, whiteSpace: 'nowrap' },
  },
  quoteMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 14,
    fontSize: 18,
    color: TextSecondary,
    fontVariantNumeric: 'tabular-nums',
  },
  quoteItem: {
    margin: 0,
    padding: '8px 12px',
    borderLeft: `3px solid ${BorderPrimary}`,
    fontSize: 18,
    lineHeight: 1.5,
    color: TextPrimary,
    '& em': {
      display: 'block',
      fontStyle: 'normal',
      fontSize: 16,
      fontWeight: 600,
      color: TextSecondary,
      marginBottom: 2,
    },
  },
  quoteItemLate: {
    borderLeftColor: warmColor,
  },
  quoteItemRise: {
    borderLeftColor: accentColor,
  },
  dimTable: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: 22,
    lineHeight: 1.45,
    '& thead tr': {
      borderBottom: `2px solid ${BorderPrimary}`,
      color: TextSecondary,
      fontSize: 20,
    },
    '& th': {
      padding: '10px 14px 14px',
      fontWeight: 600,
    },
    '& tbody tr': {
      borderBottom: `1px solid ${BorderPrimary}`,
    },
    '& td': {
      padding: '18px 14px',
      verticalAlign: 'middle',
      color: TextPrimary,
    },
  },
  dimName: {
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  dimPosHead: {
    color: accentColor,
  },
  dimNegHead: {
    color: warmColor,
  },
});
