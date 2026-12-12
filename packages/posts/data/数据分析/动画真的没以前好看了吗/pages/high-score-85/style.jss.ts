import { createStyles, FontBody, TextSecondary } from '@blog/styles/compile';

export default createStyles({
  leftCol: {
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 22, minHeight: 0,
  },
  section: {
    display: 'flex', flexDirection: 'column', minHeight: 0,
    '& h3': { fontFamily: FontBody, margin: 0, fontSize: 23, lineHeight: 1.3, fontWeight: 600 },
  },
  sectionHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 12,
  },
  subNote: {
    color: TextSecondary, fontSize: 19,
  },
  twoCol: {
    display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 36,
    minHeight: 0,
  },
  lengthBand: {
    display: 'flex', flexDirection: 'column', gap: 10,
    '& h3': { fontFamily: FontBody, margin: 0, fontSize: 23, lineHeight: 1.3, fontWeight: 600 },
  },
  lengthCaption: {
    margin: 0, fontSize: 19, lineHeight: 1.45, color: TextSecondary,
    '& strong': { color: 'inherit', fontWeight: 600 },
  },
});
