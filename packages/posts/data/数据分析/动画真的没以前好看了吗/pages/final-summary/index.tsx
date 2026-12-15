import { Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import { PageTitle } from '../../components/page-title';
import summaryStyles from '../composition-summary/style.jss';
import periods from '../score-bands/data.json';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import { lengthTrend, novelTrend } from '../section2-data.json';
import reviews from '../section4-data.json';
import sharedStyles from '../shared.jss';

function periodStats({ start, end, counts }: (typeof periods)[number]) {
  const total = counts.reduce((sum, n) => sum + n, 0);
  const years = `${start}〜${end}`;
  return {
    years,
    lowCount: counts[0],
    lowShare: (counts[0] / total).toLocaleString('zh-CN', { style: 'percent', maximumFractionDigits: 1 }),
    highCount: counts[3] + counts[4],
    courShare: lengthTrend.find(row => row.period === years)!.cour1Share.toFixed(1) + '%',
    webCount: novelTrend.find(row => row.period === years)!.web.count,
  };
}

const basePeriod = periodStats(periods.find(row => row.start === 2010)!);
const targetPeriod = periodStats(periods.find(row => row.start === 2020)!);
const goodReview = reviews.blindScale.exactPhrases.find(row => row.phrase === '好看')!;
const dissatisfied = reviews.blindScale.bySentiment.find(row => row.label === '强烈不满')!;
const satisfied = reviews.blindScale.bySentiment.find(row => row.label === '强烈满意')!;

const ledgerItems = [
  {
    stat: targetPeriod.courShare,
    color: blueColor,
    title: '动画 · 季番越来越多，改编来源也变了',
    detail: `入选的日本普通 TV 动画中，季番占比从 ${basePeriod.courShare} 升到 ${targetPeriod.courShare}，Web 轻改从 ${basePeriod.webCount} 部增至 ${targetPeriod.webCount} 部。按热度、改编来源分组，多数组的均分仍在下降。`,
  },
  {
    stat: '503 人',
    color: accentColor,
    title: '观众 · 追番留评的主力换了一批',
    detail: '2025 年，八成追番短评来自 2020 年起注册的用户。两期入选的追番用户平均给分降了 0.66 分，只看两期都入选的 503 人，降了 0.06 分。',
  },
  {
    stat: '12 类',
    color: warmColor,
    title: '标尺 · 说着相似的话，近年的观众给分更低',
    detail: `日本 TV 的 12 类题材里，好评都更常夸剧情，更少夸角色。按模型对短评的分类，「强烈不满」组的实际均分从 ${dissatisfied.m08.toFixed(2)} 分降到 ${dissatisfied.m20.toFixed(2)} 分，「强烈满意」组从 ${satisfied.m08.toFixed(2)} 分降到 ${satisfied.m20.toFixed(2)} 分。`,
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
              <p><strong>在 Bangumi 上，低分番确实多了，高分番也少了。</strong></p>
              <p>对比 {basePeriod.years} 和 {targetPeriod.years} 两个五年，低于 6 分的动画从 {basePeriod.lowCount} 部（{basePeriod.lowShare}）增至 {targetPeriod.lowCount} 部（{targetPeriod.lowShare}），8 分及以上的从 {basePeriod.highCount} 部减至 {targetPeriod.highCount} 部。</p>
              <p><strong>不过，连「好看」这两个字也掉分了。</strong></p>
              <p>把只写了「好看」的短评挑出来，<br />2008〜2014 年平均 <strong>{goodReview.m08.toFixed(2)} 分</strong>，2020〜2026 年只剩 <strong>{goodReview.m20.toFixed(2)} 分</strong>。</p>
            </div>
          </div>

          <div className={c.ledgerWrap}>
            <p className={c.ledgerKicker}>回到开头的三个问题</p>
            <ul className={c.ledger}>
              {ledgerItems.map(item => (
                <li key={item.title} className={c.row}>
                  <span className={c.stat} style={{ fontSize: 30, color: item.color }}>
                    {item.stat}
                  </span>
                  <div className={c.rowText}>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className={c.rowText} style={{ marginTop: 40 }}>
              <strong>如果动画本身没有变，评分还会下降吗？</strong>
              <p>换回当年的片单，八成老片也拿不到当年的分了。1,339 部里有 <b>1,079 部</b>在近年的短评里得分更低，整批老片平均降了 <b>0.35 分</b>。</p>
            </div>
          </div>
        </div>
      </PageLayout>
    </Section>
  );
}
