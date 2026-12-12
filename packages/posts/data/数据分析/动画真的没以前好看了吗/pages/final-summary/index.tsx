import { Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import { PageTitle } from '../../components/page-title';
import summaryStyles from '../composition-summary/style.jss';
import annual from '../annual-data.json';
import periods from '../score-bands/data.json';
import reviews from '../section4-data.json';
import sharedStyles from '../shared.jss';

function periodStats({ start, end, counts }: (typeof periods)[number]) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  // 与 P5 一样，每部入选动画权重相同。按各年保留下来的部数汇总均分。
  const scoreSum = annual
    .filter(row => row.year >= start && row.year <= end)
    .reduce((sum, row) => sum + row.meanAtLeast6 * row.atLeast6, 0);
  return {
    years: `${start}〜${end}`,
    lowShare: (counts[0] / total).toLocaleString('zh-CN', { style: 'percent', maximumFractionDigits: 1 }),
    meanAtLeast6: (scoreSum / (total - counts[0])).toFixed(2),
  };
}

const early = periodStats(periods[0]);
const recent = periodStats(periods[periods.length - 1]);
const goodReview = reviews.blindScale.exactPhrases.find(row => row.phrase === '好看')!;

const ledgerItems = [
  {
    stat: '351 部',
    tone: 'warm' as const,
    title: '低分番多了，热门番的均分也降了',
    detail: '从 2010〜2014 年到 2020〜2024 年，低于 6 分的动画多了 525 部，其中 351 部是日本普通 TV。连 3,000 票以上的热门番也降了 0.43 分。',
  },
  {
    stat: '503 人',
    tone: 'accent' as const,
    title: '追新番的主力换了一批',
    detail: '2025 年，八成追番短评来自 2020 年起注册的用户。两期追番者的平均打分降了 0.66 分，两期都入选的 503 人只降了 0.06 分。',
  },
  {
    stat: '12 类',
    tone: 'warm' as const,
    title: '好看在哪儿？观众更常夸剧情，更少夸角色了',
    detail: '日本 TV 动画的 12 类题材里，好评理由都有这个变化。就连校园恋爱番，夸角色和感情的占比也少了 6.3 个百分点。',
  },
  {
    stat: '1,079 部',
    tone: 'accent' as const,
    title: '换回当年的片单，八成老片也拿不到当年的分了',
    detail: '同样是这 1,339 部老动画，1,079 部在近年的短评里得分更低。逐部算下来，后来的观众平均少给了 0.35 分。',
  },
];

export function FinalSummary() {
  const c = summaryStyles.classes;
  return (
    <Section title="全篇总结" className={sharedStyles.classes.page}>
      <PageLayout className={sharedStyles.classes.layout}>
        <div className={c.spread}>
          <div className={c.hero}>
            <Eyebrow>全篇总结 · 1980 年至 2026 年 12 月 2 日</Eyebrow>
            <PageTitle>{'分数确实低了，\n但变的不只是动画'}</PageTitle>
            <div className={c.rule} aria-hidden="true" />
            <div className={c.narrative}>
              <p><strong>回到开头的问题：单看 Bangumi 网友打的分，似乎真是如此。</strong></p>
              <p>{early.years} 年，低于 6 分的动画只占 {early.lowShare}。<br />到了 {recent.years} 年，这个比例涨到了 {recent.lowShare}。<br />就算去掉这些作品，均分也从 {early.meanAtLeast6} 分降到了 {recent.meanAtLeast6} 分。</p>
              <p><strong>不过，连「好看」这两个字也掉分了。</strong></p>
              <p>把只写了「好看」的短评挑出来，<br />2008〜2014 年平均 <strong>{goodReview.m08.toFixed(2)} 分</strong>，2020〜2026 年平均 <strong>{goodReview.m20.toFixed(2)} 分</strong>。</p>
            </div>
          </div>

          <div className={c.ledgerWrap}>
            <ul className={c.ledger}>
              {ledgerItems.map(item => (
                <li key={item.title} className={c.row}>
                  <span className={`${c.stat} ${item.tone === 'warm' ? c.statWarm : c.statAccent}`} style={{ fontSize: 30 }}>
                    {item.stat}
                  </span>
                  <div className={c.rowText}>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </PageLayout>
    </Section>
  );
}
