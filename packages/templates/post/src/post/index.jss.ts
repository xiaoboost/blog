import {
  createStyles,
  TextPrimary,
  TextSecondary,
  TextTertiary,
  BgPrimary,
  BgSecondary,
  BorderPrimary,
  ShadowCard,
  FontBody,
  FontHeading,
  FontCode,
  WidthMain,
  RadiusSm,
  RadiusMd,
  DurationFast,
  FontSizeRegular,
  FontSizeMd,
  FontSizeLg,
  ParagraphIndentToken,
  ParagraphIndent,
  createHeadStyles,
  getHeadSelector,
  createMediaStyles,
  createMediaStylesByTemplate,
} from '@blog/styles/compile';
import { PrimaryTitleFont, SecondaryTitleFont } from '../constant';
import {
  BlockquoteBg,
  TextQuaternary,
  BgTertiary,
  BgCode,
  CodeUnderline,
  EmphasisUnderline,
  EmphasisStrongBg,
  EmphasisStrongShadow,
  FontEm,
} from '../theme/token';

const indent = 24;
const smallIndent = 14;

export default createStyles({
  postAnchor: {},
  postHeader: {},
  postHeaderTitle: {},
  postHeaderCreate: {},
  postArticle: {},
  postNoToc: {},
  postSoftBreak: {},
  noIndent: {},
  splitMark: {},
  blockquoteIcon: {},
  postDefault: {
    color: TextPrimary,
    backgroundColor: BgSecondary,
    boxShadow: ShadowCard,
    width: WidthMain,
    flexGrow: 0,
    flexShrink: 0,
    borderRadius: RadiusMd,
    overflow: 'hidden',

    ...createMediaStylesByTemplate<number | string>(
      (width) => ({
        width: typeof width === 'number' ? `${width}px` : String(width),
      }),
      {
        pc: 900,
        phone: '100%',
      },
    ),

    '&$postNoToc': {
      width: '100%',
    },
    '& $postHeader': {
      display: 'flex',
      minHeight: 50,
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: `1px solid ${BorderPrimary}`,

      ...createMediaStyles({
        pc: { margin: `0 ${indent}px` },
        phone: {
          margin: `0 ${smallIndent}px`,
          padding: '12px 0',
          flexWrap: 'wrap',
          gap: '4px 16px',
        },
      }),
    },
    '& $postHeaderTitle': {
      fontFamily: `${PrimaryTitleFont.fontFamily},${FontHeading}`,
      fontWeight: PrimaryTitleFont.fontWeight,
      color: TextPrimary,
      fontSize: 'clamp(28px, 4vw, 32px)',
      lineHeight: 1.4,
      margin: 0,
      padding: '12px 0',
      whiteSpace: 'wrap',
      width: 'calc(100% - 100px)',
      ...createMediaStyles({
        phone: {
          width: 'auto',
          padding: '0',
          fontSize: 'clamp(22px, 7vw, 28px)',
          overflowWrap: 'anywhere',
        },
      }),
    },
    '& $postHeaderCreate': {
      color: TextTertiary,
      fontSize: `calc(${FontSizeRegular} - 1px)`,
      lineHeight: 1.15,
      fontWeight: 'normal',
      fontFamily: FontBody,
    },
    '& $postArticle': {
      [ParagraphIndentToken]: '2em',
      fontSize: FontSizeMd,
      // 保留正文内部原有的排版，段落、标题等仍使用自己的行高。
      lineHeight: 'normal',
      ...createMediaStylesByTemplate(
        (width) => ({ padding: `16px ${width}px` }),
        { pc: indent, phone: smallIndent },
      ),
      ...createHeadStyles('& ', (level) => ({
        fontFamily: level <= 2
          ? `${(level === 1 ? PrimaryTitleFont : SecondaryTitleFont).fontFamily},${FontHeading}`
          : FontBody,
        fontWeight: String((level === 2 ? SecondaryTitleFont : PrimaryTitleFont).fontWeight),
        fontSize: [
          '1.75em',
          '1.375em',
          '1.125em',
          '1em',
          '1em',
        ][level - 1],
        marginTop: [
          '48px',
          '32px',
          '24px',
          '20px',
          '20px',
        ][level - 1],
        marginBottom: [
          '20px',
          '14px',
          '10px',
          '8px',
          '8px',
        ][level - 1],
        lineHeight: '1.5',
      })),
      '& h1 + h2, & h2 + h3, & h3 + h4, & h4 + h5': {
        marginTop: 16,
      },
      [getHeadSelector('& ')]: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        ...createMediaStylesByTemplate(
          (width) => ({
            marginLeft: `${-1 * width}px`,
            marginRight: `${-1 * width}px`,
          }),
          { pc: indent, phone: smallIndent },
        ),
        '& $postAnchor': {
          fontSize: '.8em',
          color: TextSecondary,
          cursor: 'pointer',
          opacity: 0,
          width: indent,
          transition: `opacity ${DurationFast}`,
          boxSizing: 'border-box',
          textAlign: 'center',
        },
        '&:hover $postAnchor, & $postAnchor:focus-visible': {
          opacity: 1,
        },
      },
      '& a:focus-visible': {
        outlineOffset: -1,
        backgroundColor: 'color-mix(in srgb, currentColor 12%, transparent)',
      },
      '& span$postSoftBreak': {
        display: 'inline-block',
        width: ParagraphIndent,
      },
      '& > *:first-child': {
        marginTop: '0 !important',
      },
      '& p': {
        lineHeight: 1.75,
        textIndent: ParagraphIndent,
        margin: '0 0 1em 0',

        '&:last-child': {
          marginBottom: 0,
        },
        '&$noIndent': {
          textIndent: '0',
        },
      },
      '& code, & pre': {
        fontFamily: FontCode,
      },
      '& code': {
        margin: '0 0.2em',
        padding: '0.2em',
        fontSize: '0.85em',
        backgroundColor: BgCode,
        borderBottom: `0.1em solid ${CodeUnderline}`,
        top: -1.5,
        borderRadius: RadiusSm,
        position: 'relative',
      },
      '& em': {
        margin: '0 2px',
        fontStyle: 'normal',
        fontFamily: FontEm,
        textDecorationLine: 'underline',
        textDecorationColor: EmphasisUnderline,
        textDecorationThickness: '1px',
        textUnderlineOffset: '0.2em',
        textDecorationSkipInk: 'auto',

        // 三个✳的强调，去掉外层原生下划线避免穿透到 strong
        '&:has(> strong)': {
          textDecorationLine: 'none',
        },

        // 三个✳的强调，样式和普通的强调有所不同
        '& > strong': {
          backgroundRepeat: 'no-repeat',
          backgroundSize: '100% 40%',
          backgroundPosition: '0 85%',
          borderRadius: RadiusSm,
          boxDecorationBreak: 'clone',
          fontWeight: 'bold',
          webkitBoxDecorationBreak: 'clone',
          backgroundImage: EmphasisStrongBg,
          padding: [
            0,
            2,
            2.5,
            2,
          ],
          textShadow: EmphasisStrongShadow,
        },
      },
      '& s': {
        textDecorationColor: TextTertiary,
      },
      '& small': {
        fontSize: '0.8em',
      },
      '& sub, & sup': {
        fontSize: '0.625em',
        lineHeight: 0,
        position: 'relative',
        verticalAlign: 'baseline',
      },
      '& sup': {
        top: '-0.7em',
      },
      '& sub': {
        bottom: '-0.15em',
      },
      '& ul, & ol': {
        lineHeight: 1.5,
        paddingLeft: '1.8em',
        marginLeft: '0.5em',

        '& > li > p': {
          textIndent: 0,
        },
        '& li': {
          marginBottom: '0.2em',
          '&:last-child': {
            marginBottom: 0,
          },
        },
        '& ol': {
          counterReset: 'list-counter',
          '& li': {
            counterIncrement: 'list-counter',
            position: 'relative',
          },
        },
      },
      '& blockquote': {
        position: 'relative',
        padding: '.8em 1.2em',
        margin: '1em 0',
        lineHeight: 1.5,
        fontSize: '90%',
        borderLeft: `0.3em solid ${TextQuaternary}`,
        backgroundColor: BlockquoteBg,

        '& $blockquoteIcon': {
          position: 'absolute',
          top: 6,
          left: 12,
          fontSize: FontSizeLg,
          zIndex: 0,
          color: TextQuaternary,
        },

        '> *': {
          marginTop: 0,
          marginBottom: '.5em',

          '&:last-child': {
            marginBottom: 0,
          },
        },
      },
      '& table': {
        display: 'block',
        width: 'max-content',
        maxWidth: '100%',
        overflow: 'auto',
        margin: '0 auto 0.8em',
        borderSpacing: 0,
        borderCollapse: 'collapse',

        '& tr': {
          backgroundColor: BgPrimary,
          borderTop: `1px solid ${BorderPrimary}`,
        },
        '& thead tr, & tbody tr:nth-child(even)': {
          backgroundColor: `color-mix(in srgb, ${BgTertiary} 50%, ${BgPrimary})`,
        },
        '& th, & td': {
          padding: [6, 13],
          border: `1px solid ${BorderPrimary}`,
        },
        '& th': {
          fontWeight: 600,
        },
      },
      '& hr': {
        height: 1,
        padding: 0,
        margin: [24, 0],
        backgroundColor: 'transparent',
        border: 'none',
        overflow: 'hidden',
        boxSizing: 'content-box',
        borderBottom: `1px solid ${BorderPrimary}`,
      },
      '& $splitMark': {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 0,
        margin: [20, 0],
        color: TextTertiary,

        '&::before, &::after': {
          content: '""',
          width: 80,
          height: 1,
          backgroundColor: BorderPrimary,
          margin: [0, 15],
        },

        '& > span': {
          fontSize: FontSizeLg,
          fontFamily: FontHeading,
        },
      },
    },
  },
});
