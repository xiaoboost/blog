import { createStyles } from '@blog/styles/compile';

export default createStyles({
  '@import': "'katex/dist/katex.css'",
  '@global': {
    'span.katex-mathml': {
      display: 'none',
    },
  },
  mathBlock: {
    margin: '1em 0',
    position: 'relative',
    overflowX: 'auto',
    '& .katex-display': {
      margin: 0,
      minWidth: 'max-content',
    },
  },
  mathInline: {
    margin: '0 0.2em',
  },
});
