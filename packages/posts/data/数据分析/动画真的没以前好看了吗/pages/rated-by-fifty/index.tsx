import { Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import { last } from '../../components/annual-trends/lines';
import { PageTitle } from '../../components/page-title';
import annual from '../annual-data.json';
import sharedStyles from '../shared.jss';
import { TrendFigure } from './trend-figure';
import styles from './style.jss';

const title = '每年有多少部动画入选，平均多少分？';
const total = annual.reduce((sum, row) => sum + row.rated50, 0);
const byCount = annual.toSorted((a, b) => a.rated50 - b.rated50);
const byScore = annual.toSorted((a, b) => a.mean50 - b.mean50);
const highestScore = byScore[byScore.length - 1];
const firstHundred = annual.find(row => row.rated50 >= 100)!;
const dip = annual.find(row => row.year === 2020)!;

export function RatedByFifty() {
  const c = styles.classes;
  return (
    <Section title={title} className={sharedStyles.classes.page}>
      <PageLayout className={c.layout}>
        <header>
          <Eyebrow>年度趋势</Eyebrow>
          <PageTitle>{title}</PageTitle>
          <div className={c.metadata}>
            <p>共 {total.toLocaleString('zh-CN')} 部动画获得至少 50 人评分。按发行年份分组统计。</p>
          </div>
        </header>
        <TrendFigure
          title="入选作品数（部）"
          metric="rated50"
          color="#587eae"
          ticks={[0, 250, 500]}
          annotations={[
            { row: byCount[0], label: '最少', dx: 36, dy: -53 },
            { row: firstHundred, label: '首次破百', dx: -40, dy: -48 },
            { row: byCount[byCount.length - 1], label: '最多', dx: -40, dy: -17 },
            { row: dip, label: '低点', dx: -6, dy: 82 },
            { row: last, label: '已入选', dx: -16, dy: 100 },
          ]}
        >
          <strong>入选动画总数趋于稳定</strong>
          <p>2013〜2025 年，每年有 400〜477 部动画入选。疫情期间，2020 年降到 400 部，2021 年便回升到 440 部。到 2022 年，入选数已回到 2018 年的水平，都是 453 部。</p>
        </TrendFigure>
        <TrendFigure
          title="年度平均分（满分 10 分）"
          metric="mean50"
          color="#318b84"
          ticks={[5.5, 6, 6.5, 7, 7.5]}
          annotations={[
            { row: highestScore, label: '最高', detail: `（${highestScore.rated50} 部入选）`, dx: 36, dy: -19 },
            { row: byScore[0], label: '最低', dx: -51, dy: 25 },
          ]}
        >
          <strong>均分整体走低</strong>
          <p>2015 年的 451 部作品平均 6.31 分，2024 年的 447 部平均 5.80 分。2023〜2025 年的均分连续三年低于 6 分。</p>
          <p>看细虚线，均分整体下降的趋势更清楚。</p>
        </TrendFigure>
      </PageLayout>
    </Section>
  );
}
