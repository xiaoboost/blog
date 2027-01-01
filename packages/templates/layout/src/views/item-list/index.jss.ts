import {
  createStyles,
  BgSecondary,
  BorderPrimary,
  RadiusMd,
  ShadowCard,
  FontHeading,
  FontSizeMd,
} from '@blog/styles/compile';
import { ListTitleFontFamily, ListTitleFontWeight } from '../../constant/font';
import { PostTitleStyle, PostSubTitleStyle } from '../main-index/index.jss';

export default createStyles({
  itemListItem: {},
  itemListSubTitle: PostSubTitleStyle,
  itemListTitle: {},
  itemList: {},
  itemListBody: {
    width: '100%',

    '& $itemListTitle': {
      fontSize: '2.4em',
      lineHeight: 1.45,
      margin: [
        0,
        10,
        20,
        10,
      ],
      fontFamily: `${ListTitleFontFamily}, ${FontHeading}`,
      fontWeight: ListTitleFontWeight,
    },
    '& $itemList': {
      width: '100%',
      backgroundColor: BgSecondary,
      boxShadow: ShadowCard,
      borderRadius: RadiusMd,
      overflow: 'hidden',

      '& $itemListItem': {
        margin: 0,
        padding: [14, 20],
        fontSize: FontSizeMd,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: `1px solid ${BorderPrimary}`,

        '&:last-child': {
          borderBottom: 'none',
        },

        // 只收紧标题和日期，标签总数沿用全局行高。
        '& > span:first-child': {
          lineHeight: 1.125,
        },
        '& time': {
          display: 'block',
          lineHeight: 1.1,
        },
        '& a': {
          ...PostTitleStyle,
          fontSize: FontSizeMd,
          lineHeight: 1,
        },
      },
    },
  },
});
