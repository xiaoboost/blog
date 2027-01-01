import {
  createStyles,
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
  postsListItemDescription: {},
  postsListItemHeader: {},
  postsListItem: {},
  postsListItemFooterIcon: {},
  postsListItemFooterTag: {},
  postsListItemFooterTagSplit: {},
  postsList: {
    color: TextPrimary,
    backgroundColor: BgSecondary,
    width: '100%',
    borderRadius: RadiusMd,
    overflow: 'hidden',
    boxShadow: ShadowCard,

    '& $postsListItem': {
      margin: 0,
      padding: '20px 24px',
      boxShadow: 'none',
      boxSizing: 'border-box',
      borderBottom: `1px solid ${BorderPrimary}`,
      fontFamily: FontBody,
      fontWeight: 'normal',
      color: TextPrimary,

      '&:last-child': {
        borderBottom: 'none',
      },
    },
    '& $postsListItemHeader': {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',

      '& a': {
        ...PostTitleStyle,
        // 标题独占行框，避免外层 span 的字体基线改变这一行的高度。
        display: 'block',
        fontSize: `calc(${FontSizeLg} - 1px)`,
        lineHeight: 1.35,
      },
      '& time': {
        ...PostSubTitleStyle,
        fontSize: `calc(${FontSizeRegular} - 1px)`,
        lineHeight: 1.15,
      },
    },
    '& $postsListItemDescription': {
      fontSize: FontSizeRegular,
      lineHeight: 20 / 14,
      marginTop: 12,
    },
    '& $postsListItemFooter': {
      fontSize: FontSizeSm,
      lineHeight: 1.5,
      marginTop: 12,
      display: 'flex',
      alignItems: 'center',

      '& $postsListItemFooterIcon': {
        marginRight: 4,
        color: TextTertiary,
      },
      '& $postsListItemFooterTagSplit': {
        color: TextTertiary,
        cursor: 'default',
      },
      '& $postsListItemFooterTag': {
        margin: 0,
        color: TextTertiary,

        '&:hover': {
          color: TextPrimary,
        },
      },
    },
  },
});
