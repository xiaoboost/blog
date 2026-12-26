import { Table, type TableColumn } from '@blog/mdx-slide';
import { ContentPage } from '../../components/content-page';
import { accentColor, secondaryColor } from '../constants';
import { community, formatNumber, opening, percentage, total } from '../data';
import styles from './style.jss';

const { groups, people, leaders, leaderNames, thousand, books, coverage, ranked } = community;
const readers = groups.map(group => ({ ...group, count: group.people }));
const titles = coverage.groups.map(group => ({ ...group, count: group.books }));

function Share({ count, all, color }: { count: number; all: number; color: string }) {
  const share = percentage(count, all);
  return (
    <div className={styles.classes.share}>
      <span>{formatNumber(count)}</span>
      <div aria-hidden="true"><div style={{ width: share, background: color }} /></div>
      <strong>{share}</strong>
    </div>
  );
}

function DistributionTable({ by }: { by: 'reader' | 'book' }) {
  const byReader = by === 'reader';
  const unit = byReader ? '本' : '条';
  const ranges = [`1〜2 ${unit}`, `3〜99 ${unit}`, `100 ${unit}及以上`];
  const rows = (byReader ? readers : titles).map((group, i) => ({ ...group, range: ranges[i] }));
  const columns: TableColumn<(typeof rows)[number]>[] = [
    { key: 'range', heading: byReader ? '评过多少本书' : '收到几条书评', rowHeader: true, render: row => row.range },
    { key: 'count', heading: byReader ? '书友人数及占比' : '书籍数量及占比', render: row => <Share count={row.count} all={byReader ? people : books} color={secondaryColor} /> },
    { key: 'reviews', heading: '书评条数及占比', render: row => <Share count={row.reviews} all={opening.reviews} color={accentColor} /> },
    { key: 'length', heading: '字数中位数', render: row => `${row.medianLength} 字` },
  ];
  return (
    <Table className={styles.classes.table} rows={rows} columns={columns} rowKey={row => row.range}
      aria-label={byReader ? '按每个账号评过的不同书目数分组' : '按每本书收到的书评条数分组'} />
  );
}

export function Reviewers() {
  const title = '书评区里的书友们';
  const c = styles.classes;
  return (
    <ContentPage label="第一节 · 写书评的人" title={title}
      lead={<>评过上千本书的，一共有 {thousand} 人。评过上百本的有 {formatNumber(groups[2].people)} 人，全站近六成的书评都是他们写的。</>}
      closing={<div className={c.callout}>
        <p>单看 2024 年，「{leaderNames[0]}」评过的书最多（{formatNumber(leaders[0])} 本），接下来是「{leaderNames[1]}」（{leaders[1]} 本）和「{leaderNames[2]}」（{leaders[2]} 本）。</p>
        <p>可也有四万多位书友，前前后后只评过一两本书。光是这些人，就占了全站书友的一半还多。</p>
      </div>}>
      <DistributionTable by="reader" />
    </ContentPage>
  );
}

export function ReviewedBooks() {
  const title = '一本书能收到几条书评？';
  const c = styles.classes;
  return (
    <ContentPage label="第一节 · 有人评的书" title={title}
      lead={<>挺巧的，{percentage(groups[0].people, people)} 的书友只评过一两本书。有人评过的书里，也有 {percentage(coverage.groups[0].books, books)} 只收到一两条书评。</>}
      closing={<div className={c.callout}>
        <p>员丘在 2024 年评过的 {formatNumber(total(opening.stars))} 本书里，有 <strong>{coverage.byYuan} 本</strong>只收到过一条书评，就是他写的那条。</p>
        <p>人气最高的是《{ranked[0].title}》。光这一本书，{formatNumber(ranked[0].people)} 位书友就写了 {formatNumber(coverage.mostReviews)} 条书评。</p>
      </div>}>
      <DistributionTable by="book" />
    </ContentPage>
  );
}
