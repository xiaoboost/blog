import { useRenderOnce } from '@blog/context/runtime';
import { stringifyClass } from '@xiao-ai/utils';
import React, { useRef } from 'react';
import { useSlideStore } from './collect/context';
import { ScopeEnd } from './collect/end';
import styles from './index.jss';
import type { SectionProps } from './types';

export function Section({
  children,
  id,
  title,
  chapter,
  className,
  style,
  ...attributes
}: SectionProps) {
  const store = useSlideStore();
  const index = useRef(-1);
  const name = chapter === true ? title : chapter || undefined;

  if (chapter !== undefined && chapter !== false && !name?.trim()) {
    throw new Error('[mdx-slide] 章节首页需要非空的 title 或 chapter 名称。');
  }

  useRenderOnce(() => {
    index.current = store.beginSection({
      ...(title && { title }),
      ...(name && { chapter: name }),
    });
  });

  return (
    <section
      {...attributes}
      id={id}
      className={stringifyClass(styles.classes.section, className)}
      style={style}
      data-slide-section={index.current}
      data-slide-title={title}
      data-slide-chapter={name}
    >
      {children}
      <ScopeEnd scope="section" />
    </section>
  );
}
