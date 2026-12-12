import { BorderPrimary, createStyles, FontBody, TextPrimary, TextSecondary } from '@blog/styles/compile';
import { accentColor, blueColor, warmColor } from '../section2-colors';

export default createStyles({
  body: {
    flex: 1, minHeight: 0,
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 28,
  },
  chartWrap: {
    flex: 1, minHeight: 0, display: 'flex', alignItems: 'center',
  },
  chart: {
    display: 'block', width: '100%', height: '100%', fontVariantNumeric: 'tabular-nums',
  },
  reasons: {
    display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 84,
  },
  reason: {
    borderTop: `1px solid ${BorderPrimary}`,
    paddingTop: 20,
    '& h3': { fontFamily: FontBody, margin: 0, fontSize: 27, lineHeight: 1.35, fontWeight: 600, color: accentColor },
    '& p': { margin: '10px 0 0', fontSize: 23, lineHeight: 1.6, color: TextSecondary },
    '& strong': { color: TextPrimary, fontWeight: 600 },
  },
  blue: { color: blueColor, fontWeight: 600 },
  warm: { color: warmColor, fontWeight: 600 },
});
