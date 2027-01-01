import { createStyles, TextSecondary, FontSizeSm } from '@blog/styles/compile';

export default createStyles({
  postImageAlt: {},
  postImageInner: {},
  postImageBox: {
    margin: [14, 0],
    textAlign: 'center',
    maxWidth: '100%',

    '& $postImageAlt': {
      color: TextSecondary,
      fontSize: FontSizeSm,
      fontWeight: 300,
      lineHeight: '1.5',
      margin: '4px 0 12px 0',
      textAlign: 'center',
    },
    '& $postImageInner': {
      cursor: 'zoom-in',
      maxWidth: '100%',
      height: 'auto',
    },
  },
});
