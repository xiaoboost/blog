import {
  createStyles,
  TextPrimary,
  TextSecondary,
  TextTertiary,
  BgSecondary,
  FontHeading,
  WidthMain,
  DurationFast,
  FontSizeXl,
  FontSizeLg,
} from '@blog/styles/compile';
import { SiteTitleFontFamily } from '../../constant/font';
import { LinkDefault, ShadowHeader } from '../../styles/theme/token';

export default createStyles({
  mainTitle: {},
  mainNavItemHighlight: {},
  mainHeaderWrapper: {
    width: '100%',
    height: 42,
    backgroundColor: BgSecondary,
    boxShadow: ShadowHeader,
    flex: '0 0 auto',
    display: 'flex',
    justifyContent: 'center',
  },
  mainHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: WidthMain,
    minWidth: 0,
    padding: [0, 10],

    '& $mainTitle': {
      display: 'flex',
      fontSize: FontSizeXl,
      lineHeight: 1.2,
      color: TextPrimary,
      alignItems: 'center',
      // 站名字体加载前，给导航留足空间，避免宽一些的备用字体把整个顶栏撑开。
      fontFamily: `${SiteTitleFontFamily}, "Times New Roman", ${FontHeading}`,
      minWidth: 0,
      overflowX: 'clip',
      whiteSpace: 'nowrap',

      '@media (max-width: 480px)': {
        fontSize: FontSizeLg,
      },
    },
  },
  mainNav: {
    display: 'flex',
    alignItems: 'center',
    whiteSpace: 'nowrap',
    height: '100%',
  },
  mainNavItem: {
    marginLeft: 20,
    color: TextTertiary,
    display: 'flex',
    alignItems: 'center',
    position: 'relative',
    height: '100%',
    transition: `color ${DurationFast}`,

    '&$mainNavItemHighlight': {
      color: TextPrimary,
    },

    '&:hover': {
      color: TextSecondary,
    },
    // 链接的点击区域占满顶栏，焦点框只围住文字，给底部的当前页标记留出空间。
    '&:focus-visible': {
      outline: 'none',
      '&::after': {
        content: '""',
        position: 'absolute',
        inset: '8px -2px',
        outline: `2px solid ${LinkDefault}`,
        borderRadius: 'inherit',
        pointerEvents: 'none',
      },
    },

    '@media (max-width: 480px)': {
      marginLeft: 10,
    },
    '@media (max-width: 340px)': {
      marginLeft: 6,
    },
  },
  mainNavItemBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 3,
    width: '100%',
    background: TextPrimary,
  },
});
