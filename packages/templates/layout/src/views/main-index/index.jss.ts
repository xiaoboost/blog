import {
  createStyles,
  mediaPhone,
  TextPrimary,
  BgSecondary,
  BorderPrimary,
  RadiusMd,
  ShadowCard,
  TextTertiary,
  FontBody,
  FontHeading,
  FontSizeSm,
  FontSizeRegular,
  FontSizeLg,
} from '@blog/styles/compile';
import { ListItemTitleFontFamily, ListItemTitleFontWeight } from '../../constant/font';

export const PostTitleStyle = {
  color: TextPrimary,
  textShadow: '0.05px 0 0 currentColor',
  fontFamily: `${ListItemTitleFontFamily}, ${FontHeading}`,
  fontWeight: ListItemTitleFontWeight,
};

export const PostSubTitleStyle = {
  color: TextTertiary,
  fontSize: FontSizeSm,
  fontWeight: 'normal',
  fontFamily: FontBody,
  transform: 'translateY(0.5px)',
};

export default createStyles({
  postsListItemFooter: {},
  postsListItemFooterIcon: { marginRight: 4 },
  postsListItemFooterText: PostSubTitleStyle,
  postsListItemDescription: {},
  postsListItemHeader: {},
  postsListItem: {},
  postsListItemTags: {},
  postsListItemFormat: {},
  postsList: {
    color: TextPrimary,
    backgroundColor: BgSecondary,
    width: '100%',
    borderRadius: RadiusMd,
    overflow: 'hidden',
    boxShadow: ShadowCard,

    '& $postsListItem': {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr) auto',
      gridTemplateAreas: '"title date" "summary summary" "meta meta"',
      gap: [12, 16],
      margin: 0,
      padding: '20px 24px',
      boxShadow: 'none',
      boxSizing: 'border-box',
      borderBottom: `1px solid ${BorderPrimary}`,
      fontFamily: FontBody,
      fontWeight: 'normal',
      color: TextPrimary,

      '& > time': {
        ...PostSubTitleStyle,
        gridArea: 'date',
        alignSelf: 'center',
        whiteSpace: 'nowrap',
        fontSize: `calc(${FontSizeRegular} - 1px)`,
        lineHeight: 1.15,
      },
      [mediaPhone]: {
        gridTemplateAreas: '"title title" "summary summary" "meta date"',
        padding: [20, 18],
        columnGap: 10,

        '& > time': {
          fontSize: FontSizeSm,
          lineHeight: 1.5,
          alignSelf: 'end',
        },
      },
      '&:last-child': {
        borderBottom: 'none',
      },
    },
    '& $postsListItemHeader': {
      gridArea: 'title',
      display: 'flex',
      alignItems: 'center',

      '& a': {
        ...PostTitleStyle,
        // 标题独占行框，避免外层 span 的字体基线改变这一行的高度。
        display: 'block',
        fontSize: `calc(${FontSizeLg} - 1px)`,
        lineHeight: 1.35,
        textWrap: 'balance',
      },
    },
    '& $postsListItemDescription': {
      gridArea: 'summary',
      fontSize: FontSizeRegular,
      lineHeight: 20 / 14,
    },
    '& $postsListItemFooter': {
      gridArea: 'meta',
      color: TextTertiary,
      fontSize: FontSizeSm,
      lineHeight: 1.5,
      display: 'flex',
      flexWrap: 'wrap',
      gap: [4, 16],
      alignItems: 'center',

      '& $postsListItemTags, & $postsListItemFormat': {
        display: 'inline-flex',
        alignItems: 'center',
      },
      '& $postsListItemTags': {
        '& $postsListItemFooterText': { display: 'inline-flex', flexWrap: 'wrap' },
        '& a': { color: 'inherit', '&:hover': { color: TextPrimary } },
      },
      '& $postsListItemFormat': {
        whiteSpace: 'nowrap',
        '& $postsListItemFooterIcon': { fontSize: 14 },
      },
    },
  },
});
