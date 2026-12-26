import { createStyles, FontBody, TextPrimary } from '@blog/styles/compile';

export default createStyles({
  page: {
    fontFamily: FontBody, color: TextPrimary, lineHeight: 1.4,
    '& h2': { margin: 0, fontSize: 60, lineHeight: 1.25 },
    '& h3': { margin: 0, fontSize: 34, fontWeight: 600 },
    ':where(&) p': { margin: 0 },
  },
});
