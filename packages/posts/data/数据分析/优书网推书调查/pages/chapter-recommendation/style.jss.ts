import { createStyles, FontHeading, PrimaryTitleFont } from '@blog/styles/compile';
import { accentColor } from '../constants';

const paper = `color-mix(in srgb, ${accentColor} 5%, transparent)`;
const displayType = {
  fontFamily: `${PrimaryTitleFont.fontFamily}, ${FontHeading}`, fontWeight: PrimaryTitleFont.fontWeight,
};

export default createStyles({
  spread: {
    display: 'grid', height: '100%', gridTemplateColumns: '660px 1fr', background: paper,
  },
  cover: {
    position: 'relative', isolation: 'isolate', paddingTop: 74, textAlign: 'center',
    background: '#f4ebd7', color: '#163136',
    '&& h2': { ...displayType, margin: 0, fontSize: 53, lineHeight: 1.4, textIndent: '1em' },
    '& strong': {
      display: 'block', margin: '8px 0', textIndent: 0, fontSize: 78, fontWeight: 'inherit',
      lineHeight: 1.35, letterSpacing: '-.02em',
    },
  },
  letter: {
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    padding: '58px 60px 55px', fontSize: 30, lineHeight: 1.6, textWrap: 'balance',
  },
  signoff: {
    paddingTop: 8,
    '& p + p': { ...displayType, marginTop: 12, fontSize: 50, lineHeight: 1.4 },
  },
});
