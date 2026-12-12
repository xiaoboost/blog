import { Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import { PageTitle } from '../../components/page-title';
import summaryStyles from '../composition-summary/style.jss';
import { earlyLow, lastYear, recentHigh, recentLow } from '../long-review-ecosystem/stats';
import sharedStyles from '../shared.jss';

const ledgerItems = [
  {
    stat: '30.5%',
    tone: 'accent' as const,
    title: '短评越写越长，也越像拆项评测',
    detail: '短评均长从 15.3 字增至 49.6 字，拆项评析占比从 8.8% 涨逾三倍至 30.5%，低分反讽升至 12.5%。',
  },
  {
    stat: '12/12',
    tone: 'accent' as const,
    title: '全题材都在少夸角色、多夸剧情与制作',
    detail: '差评永远以剧情居首且套路批评抬头；好评则从“角色情感”统一转向“剧情节奏与工业水准”。',
  },
  {
    stat: `${lastYear.zeroReplyPct.toFixed(1)}%`,
    tone: 'warm' as const,
    title: `${lastYear.year} 年的 ${lastYear.count.toLocaleString('zh-CN')} 篇长评里，近一半没人回`,
    detail: `每万条 1〜4 分短评里，能匹配到长评的从 ${earlyLow} 条增至 ${recentLow} 条。近年最多的仍是 9〜10 分组，达到 ${recentHigh} 条。`,
  },
  {
    stat: '−0.88',
    tone: 'warm' as const,
    title: '尺子变严了，而且骂的时候扣得更狠',
    detail: '同样表达强烈不满，实打分从 4.86 跌到 3.97（−0.88）；强烈好评只降 0.33 分。新一代高阅片量用户的尺子最严。',
  },
];

export function ReviewSummary() {
  const c = summaryStyles.classes;
  return (
    <Section title="第四节小结" className={sharedStyles.classes.page}>
      <PageLayout className={sharedStyles.classes.layout}>
        <div className={c.spread}>
          <div className={c.hero}>
            <Eyebrow>第四节小结</Eyebrow>
            <PageTitle>{'评论从随感走向评测\n同样的话今天少打半分'}</PageTitle>
            <div className={c.rule} aria-hidden="true" />
            <div className={c.narrative}>
              <p>
                翻开评论正文后，社区话语的变化比数字更鲜明：大家写得更长、更挑剔套路与剧本，评分尺度也明显收紧，尤其对不满作品扣分更狠。
              </p>
              <p>
                这一节我们遮住片名，把文字本身固定下来看尺度。但每年追的新番终究不是同一批片子。<strong>接下来把片名放回来，看同一批动画。内容一帧没变，隔了这些年，后来的人还会给它相近的评价吗？</strong>
              </p>
            </div>
          </div>

          <div className={c.ledgerWrap}>
            <p className={c.ledgerKicker}>评论内容与打分标尺的四个观察</p>
            <ul className={c.ledger}>
              {ledgerItems.map(item => (
                <li key={item.title} className={c.row}>
                  <span className={`${c.stat} ${item.tone === 'warm' ? c.statWarm : c.statAccent}`}>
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
