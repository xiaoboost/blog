import { BorderPrimary, createStyles, TextPrimary, TextSecondary } from '@blog/styles/compile';

export default createStyles({
  wrap: {
    flex: 1, minHeight: 0,
    display: 'flex', flexDirection: 'column', justifyContent: 'center',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    borderBottom: `1px solid ${BorderPrimary}`,
    '& thead tr': {
      borderBottom: `2px solid ${BorderPrimary}`,
    },
    '& th': {
      padding: '0 20px 14px 0',
      fontSize: 20, lineHeight: 1.4, fontWeight: 600, color: TextSecondary,
    },
    '& th:last-child, & td:last-child': {
      paddingRight: 0,
    },
    '& tbody tr': {
      borderTop: `1px solid ${BorderPrimary}`,
    },
    '& td': {
      padding: '22px 32px 22px 0',
      verticalAlign: 'top',
    },
  },
  chapterCell: {
    width: '27%',
  },
  questionCell: {
    width: '34%',
    fontSize: 23, lineHeight: 1.56, color: TextPrimary,
  },
  methodCell: {
    width: '39%',
    fontSize: 22, lineHeight: 1.58, color: TextSecondary,
    fontVariantNumeric: 'tabular-nums',
  },
  sectionName: {
    display: 'block',
    fontSize: 24, lineHeight: 1.38, fontWeight: 600, color: TextPrimary,
  },
  tag: {
    display: 'inline-block',
    marginTop: 6,
    fontSize: 19, lineHeight: 1.35, fontWeight: 600, color: TextSecondary,
  },
});
