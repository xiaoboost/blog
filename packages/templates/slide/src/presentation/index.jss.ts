import { SlideWidth, SlideHeight } from '@blog/mdx-slide/shared';
import {
  createStyles,
  BgSecondary,
  BorderPrimary,
  RadiusLg,
  ShadowCard,
  TextPrimary,
} from '@blog/styles/compile';

export default createStyles({
  presentation: {
    position: 'relative',
    width: '100%',
    maxWidth: 'min(1600px, max(640px, calc((100svh - 190px) * 16 / 9)))',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    '&:fullscreen': {
      maxWidth: 'none',
      background: BgSecondary,
      '& $card': {
        width: `min(100vw, calc(100dvh * ${SlideWidth} / ${SlideHeight}))`,
        maxWidth: 'none',
        borderRadius: 0,
        boxShadow: 'none',
        userSelect: 'none',
        cursor: 'pointer',
      },
    },
  },
  card: {
    position: 'relative',
    width: '100%',
    touchAction: 'pan-y pinch-zoom',
    userSelect: 'text',
    aspectRatio: `${SlideWidth} / ${SlideHeight}`,
    overflow: 'clip',
    borderRadius: RadiusLg,
    background: BgSecondary,
    color: TextPrimary,
    boxShadow: `0 0 0 1px ${BorderPrimary}, ${ShadowCard}`,
    outlineOffset: -3,
    outline: 'none',
    '&:focus:not(:focus-visible)': { outline: 'none' },
  },
  canvas: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: SlideWidth,
    height: SlideHeight,
    transformOrigin: 'top left',
    visibility: 'hidden',
    '& [data-slide-section]': {
      display: 'none',
      position: 'absolute',
      left: 0,
      top: 0,
    },
    '& [data-slide-section]:not([hidden]):first-of-type': { display: 'block' },
  },
});
