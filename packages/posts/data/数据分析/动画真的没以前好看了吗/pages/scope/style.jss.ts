import { createStyles, FontBody, TextSecondary } from '@blog/styles/compile';
import { accentColor } from '../shared.jss';

export default createStyles({
  layout: { display: 'flex', flexDirection: 'column' },
  lead: { margin: '24px 0 0', fontSize: 30, lineHeight: 1.5, color: TextSecondary, '& a': { color: 'inherit' } },
  columns: {
    flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 0.95fr)', alignItems: 'center', columnGap: 92,
    '& h3': { fontFamily: FontBody, margin: 0, fontSize: 35, lineHeight: 1.4 },
  },
  column: { display: 'flex', flexDirection: 'column', gap: 52 },
  share: { '& p': { margin: 0, fontSize: 27, lineHeight: 1.6, color: TextSecondary } },
  shareHeading: {
    display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
    '& strong': { color: accentColor, fontSize: 56, fontVariantNumeric: 'tabular-nums' },
  },
  bar: { display: 'block', width: '100%', margin: '10px 0 16px' },
  selected: { fill: accentColor },
  explanation: { '& p': { margin: '10px 0 0', fontSize: 28, lineHeight: 1.6, color: TextSecondary } },
  comparison: { marginTop: 22, whiteSpace: 'nowrap' },
  adopted: { color: accentColor, fontWeight: 600 },
  note: { fontSize: 22, color: TextSecondary },
});
