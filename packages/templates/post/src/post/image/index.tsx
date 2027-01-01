import { dirname, resolve } from 'path';
import { usePageAsset, useRenderContext } from '@blog/context/runtime';
import { readImageMetadata } from '@blog/node';
import { isUrl } from '@blog/shared';
import React from 'react';

import styles from './index.jss';

export interface Props {
  alt?: string;
  src: string;
  loading?: 'eager' | 'lazy';
}

export function img({ src, alt, loading = 'lazy' }: Props) {
  const { page, isPreBuild } = useRenderContext();
  const absolutePath = !isPreBuild && !isUrl(src) && page.type === 'post'
    ? resolve(dirname(page.data.post.data.filePath), decodeURIComponent(src))
    : undefined;
  const asset = usePageAsset(absolutePath);
  const finalPath = asset?.path;

  // 预构建阶段不渲染
  if (!finalPath) {
    return null;
  }

  // 外部 URL 直出
  if (isUrl(src)) {
    return (
      <figure className={styles.classes.postImageBox}>
        <img
          className={styles.classes.postImageInner}
          src={src}
          alt={alt}
          loading={loading}
        />
        {alt && <figcaption className={styles.classes.postImageAlt}>{alt}</figcaption>}
      </figure>
    );
  }

  // 复用已登记的图片内容，让浏览器在懒加载前就能按比例留出空间。
  const { width, height } = readImageMetadata(asset.content);

  return (
    <figure className={styles.classes.postImageBox}>
      <img
        className={styles.classes.postImageInner}
        src={finalPath}
        width={width}
        height={height}
        alt={alt}
        loading={loading}
      />
      {alt && <figcaption className={styles.classes.postImageAlt}>{alt}</figcaption>}
    </figure>
  );
}
