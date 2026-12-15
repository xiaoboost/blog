import { Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import { PageTitle } from '../../components/page-title';
import summaryStyles from '../composition-summary/style.jss';
import { earlyLow, lastYear, recentHigh, recentLow } from '../long-review-ecosystem/stats';
import sharedStyles from '../shared.jss';

const ledgerItems = [
  {
    stat: '30.5%',
    tone: 'accent' as const,
    title: '短评越写越长，也越写越像评测',
    detail: '短评平均从 15.3 字增至 49.6 字，分项评析占比从 8.8% 升到 30.5%，低分短评里反讽的比例升至 12.5%。',
  },
  {
    stat: '12/12',
    tone: 'accent' as const,
    title: '12 类题材的好评都在少夸角色、多夸剧情',
    detail: '差评里，12 类题材最常挨骂的都是剧情和节奏。这些年，批评套路和缺乏新意的比例也在上升。',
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
    title: '表达不满的短评，分数降得更多',
    detail: '按模型读出的语气分组，「强烈不满」这档的实际均分降了 0.88 分，「强烈满意」这档降了 0.33 分。',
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
            <PageTitle>{'短评越写越像评测\n说法相近，给分却低了'}</PageTitle>
            <div className={c.rule} aria-hidden="true" />
            <div className={c.narrative}>
              <p>
                大家写得更长，也更常谈剧情和制作。写下差不多的话时，近年的观众往往给分更低，尤其在表达不满时。
              </p>
              <p>
                这可能是大家打分更严了。可两个人都写「好看」，喜欢的程度未必一样，何况每年追的新番也不同。
              </p>
              <p>
                接下来，把片名放回来。<strong>如果动画本身没有变，评分还会下降吗？</strong>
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
