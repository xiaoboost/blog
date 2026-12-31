import { defineResources, getReference } from '@blog/context/runtime';
import { Copy, Check, Close } from '@blog/icons';
import { stringifyClass } from '@xiao-ai/utils';
import highlight from 'highlight.js';
import React from 'react';

import script from './code-block.script';
import styles from './index.jss';

import {
  getHighlightCode,
  getMinSpaceWidth,
  addSplitLabel,
  getLangLabel,
} from './utils';

export * from './utils';
export { styles };

export const resources = defineResources(script);

/** 自定义行 */
interface CustomLine {
  /** 此行不计行数 */
  noIndex?: boolean;
  /** 自定义类名 */
  classNames?: string[];
}

export interface WrapperProps {
  /** 代码语言 */
  lang?: string;
  /** 是否显示复制按钮，默认开启 */
  copyable?: boolean;
  /** 代码共几行 */
  lineCount: number;
  /**
   * 高亮的行数
   *
   * @description 行号从`1`开始
   */
  highlightLines?: Record<number, boolean>;
  /**
   * 不标记行数
   *
   * @description 行号从`1`开始
   */
  customLines?: Record<number, CustomLine>;
  /** 代码列表的样式名称 */
  lineListClassName?: string;
  /** 序号列表样式名称 */
  indexListClassName?: string;
  /** 代码框样式名称 */
  wrapperClassName?: string;
}

export function CodeBlockWrapper(props: React.PropsWithChildren<WrapperProps>) {
  const { classes } = styles;
  const {
    lang,
    copyable = true,
    lineCount,
    highlightLines = {},
    customLines = {},
    children,
  } = props;
  const lines: React.JSX.Element[] = [];

  for (let i = 1, lineIndex = 1; i <= lineCount; i++, lineIndex++) {
    const isHighlight = highlightLines[i];
    const custom = customLines[i];

    lines.push(
      <li
        key={lineIndex}
        className={stringifyClass(...(custom?.classNames ?? []), {
          [classes.codeBlockHighlightLine]: isHighlight,
        })}
      >
        {custom?.noIndex ? ' ' : lineIndex}
      </li>,
    );

    if (custom?.noIndex) {
      lineIndex--;
    }
  }

  return (
    <pre className={stringifyClass(classes.codeBlockWrapper, props.wrapperClassName)}>
      <span className={classes.codeBlockActions}>
        {lang ? <span className={classes.codeBlockLabel}>{getLangLabel(lang)}</span> : null}
        {copyable
          ? (
            <button
              type="button"
              className={classes.codeBlockCopy}
              data-copy-state="idle"
              aria-label="复制代码"
              title="复制代码"
            >
              <Copy className={classes.codeBlockCopyIcon} />
              <Check className={classes.codeBlockCopySuccess} />
              <Close className={classes.codeBlockCopyError} />
              <span className={classes.codeBlockCopyStatus} aria-live="polite" aria-atomic="true" />
            </button>
          )
          : null}
      </span>
      <code className={classes.codeBlockList}>
        <ul className={stringifyClass(classes.codeBlockGutter, props.indexListClassName)}>
          {lines}
        </ul>
        <span className={classes.codeBlockBox}>
          <ul className={stringifyClass(classes.codeBlockCode, props.lineListClassName)}>
            {children}
          </ul>
        </span>
      </code>
    </pre>
  );
}

export interface CodeBlockProps {
  lang?: string;
  copyable?: boolean;
}

function renderCode(code: string, language: string, tabWidth: number) {
  const rendered = highlight.highlight(code, { language });
  return addSplitLabel(rendered.value.trim(), tabWidth);
}

export function CodeBlock({ lang, copyable, children }: React.PropsWithChildren<CodeBlockProps>) {
  if (typeof children !== 'string') {
    throw new Error('代码块的子元素必须是字符串');
  }

  interface CodeBlockData {
    lines: string[];
    highlight: Record<number, boolean>;
  }

  const { classes } = styles;
  const lan = lang ? lang.toLowerCase() : '';
  const { code, highlightLines } = getHighlightCode(children);
  const cache = getReference<Map<string, CodeBlockData>>('code-block-normal', new Map());
  const { lines, highlight } = (() => {
    // 缓存的 HTML 含缩进线类名，样式热更新后不能复用旧类名。
    const key = JSON.stringify([lan, children, classes.codeBlockSplit]);

    if (cache.has(key)) {
      return cache.get(key)!;
    }

    const tabWidth = getMinSpaceWidth(children);
    const result = {
      lines: renderCode(code, lan, tabWidth),
      highlight: highlightLines,
    };

    cache.set(key, result);

    return result;
  })();

  return (
    <CodeBlockWrapper
      lang={lang}
      copyable={copyable}
      lineCount={lines.length}
      highlightLines={highlight}
    >
      {lines.map((line, i) => (
        <li
          key={i}
          className={stringifyClass({
            [classes.codeBlockHighlightLine]: highlight[i + 1],
          })}
          dangerouslySetInnerHTML={{ __html: line }}
        />
      ))}
    </CodeBlockWrapper>
  );
}
