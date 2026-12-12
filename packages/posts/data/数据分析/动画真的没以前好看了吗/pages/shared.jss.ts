import { createStyles, FontBody, TextPrimary, TextSecondary } from '@blog/styles/compile';

export const accentColor = '#318b84';

export default createStyles({
  page: {
    fontFamily: FontBody, color: TextPrimary, lineHeight: 1.4,
    '& h2': { margin: 0, fontSize: 60, lineHeight: 1.25 },
  },
  layout: { display: 'flex', flexDirection: 'column' },
  lead: { margin: '12px 0 24px', color: TextSecondary, fontSize: 28 },
  note: {
    marginTop: 18, color: TextSecondary, fontSize: 22,
    '& a': { color: 'inherit' },
  },
});
