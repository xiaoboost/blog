import { Table, type TableColumn } from '@blog/mdx-slide';
import { AnalysisPage } from '../../components/analysis-page';
import periods from './data.json';
import styles from './style.jss';

const bands = ['低于 6 分', '6.0〜6.9 分', '7.0〜7.9 分', '8.0〜8.4 分', '8.5 分及以上'];
const rows = periods.map(period => ({ ...period, total: period.counts.reduce((sum, n) => sum + n, 0) }));
type Period = (typeof rows)[number];

const columns: TableColumn<Period>[] = [
  { key: 'year', heading: '发行年份', rowHeader: true, className: styles.classes.year, render: row => `${row.start}〜${row.end}` },
  { key: 'total', heading: '入选部数', className: styles.classes.total, render: row => row.total.toLocaleString('zh-CN') },
  ...bands.map((heading, i) => ({
    key: heading,
    heading,
    render: (row: Period) => {
      const count = row.counts[i];
      const share = count / row.total;
      return (
        <div className={styles.classes.cell} style={{ backgroundColor: `rgba(49, 139, 132, ${share})` }}>
          <strong>{(share * 100).toFixed(1)}%</strong>
          <span>{count} 部</span>
        </div>
      );
    },
  })),
];

export function ScoreBands() {
  const c = styles.classes;
  return (
    <AnalysisPage
      eyebrow="评分分布"
      title="每五年，动画的评分分布怎么变了？"
      description={(
        <>
          均分走低可以来自低分作品增多，也可以来自高分作品减少。
          <br />
          下面按发行年份分组，每五年一组，表里列出了各分数段的部数和占比。
        </>
      )}
    >
      <div className={c.body}>
        <div className={c.tableWrap}>
          <Table aria-label="各发行时期的评分分布，每档显示组内占比和部数" rows={rows} rowKey={row => row.start} columns={columns} className={c.table} />
        </div>
        <aside className={c.insights}>
          <div>
            <strong>评分重心跌破 6 分</strong>
            <p>1990〜2019 年，占比最高的一直是 6.0〜6.9 分（44%〜47%）。2020〜2024 年起，重心首次移入 6 分以下（44.7%），2025〜2026 年已过半。</p>
          </div>
          <div>
            <strong>底部翻倍，高分段也在收缩</strong>
            <p>2010〜2014 年与 2020〜2024 年的总数接近（1,984 对 2,200 部），但低于 6 分的作品从 459 部增至 984 部，7 分及以上从 587 部减至 383 部（8 分及以上从 60 部减至 36 部）。</p>
          </div>
          <p className={c.transition}>低分增多与高分减少同时发生——把 6 分以下去掉，剩下的作品均分还会往下掉吗？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
