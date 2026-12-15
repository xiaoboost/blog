import { Bar, Chart } from '@blog/mdx-chart';
import { Eyebrow, PageLayout, Section, Table, type TableColumn } from '@blog/mdx-slide';
import { ArchiveSource } from '../../components/analysis-page';
import { PageTitle } from '../../components/page-title';
import sharedStyles from '../shared.jss';
import { listed, rated, selected, thresholds, votes } from './data';
import styles from './style.jss';

const title = '哪些动画算进了年度均分？';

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
  { key: 'decadeChange', heading: '两期均分变化', render: row => renderCell(row, formatChange(row.decadeChange)) },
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
    <Section title={title} className={sharedStyles.classes.page}>
      <PageLayout className={c.layout}>
        <header>
          <Eyebrow>取样标准</Eyebrow>
          <PageTitle>{title}</PageTitle>
          <p className={c.lead}>
            Bangumi 收录的 1980〜2026 年动画共有 {listed.toLocaleString('zh-CN')} 部，其中 {rated.toLocaleString('zh-CN')} 部有人打过分。
            <br />
            我们按发行年份统计，每部动画的均分只算一次。无论有 3 人还是 3,000 人打分，这部动画在年度均分里占的分量都一样。
          </p>
        </header>
        <div className={c.columns}>
          <div className={c.explanation}>
            <h3>至少要有多少人打过分？</h3>
            <p>打分的人少，均分容易波动。门槛太高，老动画又剩不下几部。</p>
            <p>从 Bangumi 的归档看，动画通常要<strong>超过 50 人评分</strong>才有排名。我们参考这个标准，比较了四种取样门槛。</p>
            <Table className={c.comparison} aria-label="不同票数门槛下的入选作品数、1980 年入选数和两期均分变化"
              rows={thresholds} rowKey={row => row.minimum} columns={columns} />
            <p>门槛设在 30、50 或 100 票，均分都下降了 0.48〜0.49 分。但如果要求至少 100 票，1980 年就只剩 10 部动画。为兼顾评分的稳定性和早年的样本量，本文选取<strong>至少 {adoptedMinimum} 人评分</strong>的动画。</p>
          </div>
          <div className={c.column}>
            <Share label="有多少动画入选？" count={selected} total={rated}
              detail={`${rated.toLocaleString('zh-CN')} 部有评分的动画里，${selected.toLocaleString('zh-CN')} 部拿到了至少 ${adoptedMinimum} 票。`} />
            <Share label="这些动画拿到了多少票？" count={votes.selected} total={votes.total}
              detail={`全部 ${votes.total.toLocaleString('zh-CN')} 票中，有 ${votes.selected.toLocaleString('zh-CN')} 票投给了这些动画。同一人给两部动画打分，算两票。`} />
          </div>
        </div>
        <footer className={c.note}>数据取自 <ArchiveSource />。表中比较的是 2020〜2024 年与 2010〜2014 年的作品均分。</footer>
      </PageLayout>
    </Section>
  );
}
