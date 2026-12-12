import { Bar, Chart } from '@blog/mdx-chart';
import { Eyebrow, PageLayout, Section, Table, type TableColumn } from '@blog/mdx-slide';
import { ArchiveSource } from '../../components/analysis-page';
import { PageTitle } from '../../components/page-title';
import sharedStyles from '../shared.jss';
import { listed, rated, selected, thresholds, votes } from './data';
import styles from './style.jss';

const title = '为什么选至少 50 人评分的动画？';

const adoptedMinimum = 50;

function formatChange(change: number) {
  return `${change < 0 ? '−' : '+'}${Math.abs(change).toFixed(2)} 分`;
}

function renderCell(row: (typeof thresholds)[number], text: string) {
  return row.minimum === adoptedMinimum
    ? <span className={styles.classes.adopted}>{text}</span>
    : text;
}

const columns: TableColumn<(typeof thresholds)[number]>[] = [
  {
    key: 'minimum',
    heading: '入选门槛',
    rowHeader: true,
    render: row => renderCell(row, row.minimum === adoptedMinimum ? `${row.minimum} 票（本文）` : `${row.minimum} 票`),
  },
  { key: 'titles', heading: '入选作品', render: row => renderCell(row, `${row.titles.toLocaleString('zh-CN')} 部`) },
  { key: 'year1980', heading: '1980 年入选', render: row => renderCell(row, `${row.year1980} 部`) },
  { key: 'decadeChange', heading: '近十年均分变化', render: row => renderCell(row, formatChange(row.decadeChange)) },
];

function Share({ label, count, total, detail }: { label: string; count: number; total: number; detail: string }) {
  const c = styles.classes;
  const share = count / total;
  const width = 840;
  return (
    <div className={c.share}>
      <div className={c.shareHeading}><h3>{label}</h3><strong>{(share * 100).toFixed(1)}%</strong></div>
      <Chart width={width} height={18} aria-hidden="true" className={c.bar}>
        <Bar width={width} height={18} fill="currentColor" opacity={0.13} />
        <Bar width={width * share} height={18} className={c.selected} />
      </Chart>
      <p>{detail}</p>
    </div>
  );
}

export function Scope() {
  const c = styles.classes;
  return (
    <Section title="取样标准" className={sharedStyles.classes.page}>
      <PageLayout className={c.layout}>
        <header>
          <Eyebrow>取样标准</Eyebrow>
          <PageTitle>{title}</PageTitle>
          <p className={c.lead}>
            1980〜2026 年的 {listed.toLocaleString('zh-CN')} 部动画中，有 {rated.toLocaleString('zh-CN')} 部得到过评分。
            <br />
            数据取自 <ArchiveSource />。
          </p>
        </header>
        <div className={c.columns}>
          <div className={c.column}>
            <Share label="有多少作品入选？" count={selected} total={rated}
              detail={`在 ${rated.toLocaleString('zh-CN')} 部有评分的动画中，${selected.toLocaleString('zh-CN')} 部达到 50 票。`} />
            <Share label="有多少评分票投给了入选作品？" count={votes.selected} total={votes.total}
              detail={`全部 ${votes.total.toLocaleString('zh-CN')} 张评分票中，有 ${votes.selected.toLocaleString('zh-CN')} 张投给了这些作品。`} />
          </div>
          <div className={c.explanation}>
            <h3>门槛定多高合适？</h3>
            <p>评分人数太少，一张极端打分就能把均分拉偏。Bangumi 站内排行以 50 票为界，超过 50 人评分才计入排名；到这一档，单张极端票对均分的影响压到 0.1 分以内。</p>
            <Table className={c.comparison} aria-label="不同票数门槛下的入选作品数、1980 年入选数和近十年均分变化"
              rows={thresholds} rowKey={row => row.minimum} columns={columns} />
            <p>门槛提到 100 票，1980 年只剩 10 部入选，早年样本会过于稀疏；而在 30〜100 票之间，近十年均分降幅都在 0.48〜0.49 分。</p>
          </div>
        </div>
        <footer className={c.note}>同一人给两部动画打分，算两票。近十年均分变化指 2020〜2024 年较 2010〜2014 年的变化。</footer>
      </PageLayout>
    </Section>
  );
}
