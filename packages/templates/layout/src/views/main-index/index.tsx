import { useRenderContext } from '@blog/context/runtime';
import { OpenBook, SlideScreen } from '@blog/icons';
import { normalizeUrl } from '@blog/node';
import type { PostExportData } from '@blog/types';
import Moment from 'moment';
import React from 'react';
import { Tags } from '../../components/icons';
import { type LayoutProps, Layout } from '../../components/layout';
import { type PaginationProps, Pagination } from '../../components/pagination';
import { ListItemTitleFontFamily } from '../../constant/font';

import styles from './index.jss';

function PostFormat({ data, config }: PostExportData) {
  if (data.template === 'slide') {
    const count = config.slide?.sections.length;
    return (
      <span className={styles.classes.postsListItemFormat}>
        <SlideScreen className={styles.classes.postsListItemFooterIcon} />
        <span className={styles.classes.postsListItemFooterText}>
          {count ? `幻灯片 · ${count} 页` : '幻灯片'}
        </span>
      </span>
    );
  }

  const { wordCount } = config;
  return (
    <span className={styles.classes.postsListItemFormat}>
      <OpenBook className={styles.classes.postsListItemFooterIcon} />
      <span className={styles.classes.postsListItemFooterText}>
        {wordCount ? `${wordCount.toLocaleString('zh-CN')} 字` : '文章'}
      </span>
    </span>
  );
}

function Post(props: PostExportData) {
  const { data: post } = props;

  return (
    <article className={styles.classes.postsListItem}>
      <header className={styles.classes.postsListItemHeader}>
        <span>
          <a href={normalizeUrl(post.pathname)}>{post.title}</a>
        </span>
      </header>
      <time dateTime={new Date(post.create).toISOString()}>
        {Moment.utc(post.create).format('YYYY-MM-DD')}
      </time>
      <div className={styles.classes.postsListItemDescription}>{post.description}</div>
      <footer className={styles.classes.postsListItemFooter}>
        {post.tags.length > 0 && (
          <span className={styles.classes.postsListItemTags}>
            <Tags className={styles.classes.postsListItemFooterIcon} aria-hidden="true" />
            <span className={styles.classes.postsListItemFooterText}>
              {post.tags.map((tag, i) => (
                <React.Fragment key={tag.name}>
                  {i > 0 && '、'}
                  <a href={tag.url} title={`跳转至“${tag.name}”标签页面`}>{tag.name}</a>
                </React.Fragment>
              ))}
            </span>
          </span>
        )}
        <PostFormat {...props} />
      </footer>
    </article>
  );
}

export interface MainIndexProps extends LayoutProps, PaginationProps {
  posts: PostExportData[];
}

export function MainIndex(props: MainIndexProps) {
  const { isPreBuild, page } = useRenderContext();

  // 预构建阶段收集列表项标题字体字符
  if (isPreBuild && page) {
    const bkt = page.getFontBucket(ListItemTitleFontFamily);

    for (const post of props.posts ?? []) {
      bkt.addText(post.data.title);
    }
  }

  return (
    <Layout {...props}>
      <div className={styles.classes.postsList}>
        {(props.posts ?? []).map((post) => (
          <Post key={post.data.create} {...post} />
        ))}
      </div>
      <Pagination {...props} />
    </Layout>
  );
}
