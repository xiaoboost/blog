import { BorderPrimary, createStyles, TextSecondary } from '@blog/styles/compile';
import { accentColor, secondaryColor } from '../constants';

export default createStyles({
  table: {
    width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse', textAlign: 'left',
    fontVariantNumeric: 'tabular-nums', fontSize: 30,
    '& th, & td': { height: 58, padding: '0 18px', fontWeight: 400, borderBottom: `1px solid ${BorderPrimary}` },
    '& thead th': { fontSize: 26, color: TextSecondary, borderBottom: `3px solid ${secondaryColor}` },
    '& thead th:first-child': { width: 130 },
    '& thead th:nth-child(2)': { width: 490 },
    '& thead th:nth-child(3)': { width: 340 },
    '& thead th:nth-child(4)': { width: 310 },
    '& tr > :nth-last-child(-n+3)': { textAlign: 'right' },
    '& tbody th, & td:last-child': { fontWeight: 600 },
  },
  focus: {
    background: `${accentColor}10`,
    '&& td:nth-child(4)': { color: accentColor, fontWeight: 700, fontSize: 36 },
  },
});
