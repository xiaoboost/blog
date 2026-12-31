import { defineResources } from '@blog/context/runtime';
import { default as Katex, type KatexOptions } from 'katex';

import styles from './index.jss';
import assets from './katex.script';

import './asset';

interface Props {
  children: string;
  options?: KatexOptions;
}

const baseOptions: KatexOptions = {
  displayMode: true,
  output: 'html',
};

export function MathBlock({ children, options }: Props) {
  return (
    <p
      className={styles.classes.mathBlock}
      dangerouslySetInnerHTML={{
        __html: Katex.renderToString(children.trim(), {
          ...baseOptions,
          ...options,
          displayMode: true,
        }),
      }}
    />
  );
}

export function MathInline({ children, options }: Props) {
  return (
    <span
      className={styles.classes.mathInline}
      dangerouslySetInnerHTML={{
        __html: Katex.renderToString(children.trim(), {
          ...baseOptions,
          ...options,
          displayMode: false,
        }),
      }}
    />
  );
}

export const resources = defineResources(assets);
