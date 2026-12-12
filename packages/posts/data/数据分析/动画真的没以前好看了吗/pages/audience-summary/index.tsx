import { Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import { PageTitle } from '../../components/page-title';
import summaryStyles from '../composition-summary/style.jss';
import sharedStyles from '../shared.jss';

const ledgerItems = [
  {
    stat: '81.2%',
    tone: 'accent' as const,
    title: '写追番短评的主力换了',
    detail: '2025 年首播作品的追番短评中，八成来自 2020 年起注册的用户。三代人给同批作品的均分都在 5.6 分左右。',
  },
  {
    stat: '−0.06',
    tone: 'warm' as const,
    title: '两期都有记录的账号，均分只降了 0.06 分',
    detail: '各期合格账号的均分从 7.22 降至 6.56。只看两期都合格的 503 人，均分从 6.71 变为 6.65。',
  },
  {
    stat: '−0.43',
    tone: 'warm' as const,
    title: '阅片量较大的组，相对给分偏低',
    detail: '2020 年起注册、看过至少千部的用户，给近年作品的分数平均比所评作品的全站均分低 0.43 分。',
  },
  {
    stat: '5.97%',
    tone: 'accent' as const,
    title: '弃番短评均分更低，冷门档极低分票占比上升',
    detail: '标记弃番的短评均分从 5.09 降到 4.05。不到千票的日本 TV，1〜2 分票占比从 1.88% 升至 5.97%。',
  },
];

export function AudienceSummary() {
  const c = summaryStyles.classes;
  return (
    <Section title="第三节小结" className={sharedStyles.classes.page}>
      <PageLayout className={sharedStyles.classes.layout}>
        <div className={c.spread}>
          <div className={c.hero}>
            <Eyebrow>第三节小结</Eyebrow>
            <PageTitle>{'追番均分下降\n两期都留评的人降幅较小'}</PageTitle>
            <div className={c.rule} aria-hidden="true" />
            <div className={c.narrative}>
              <p>
                两个时期里，给当年新番留评的合格账号平均打分降了 0.66 分。两期都达到留评门槛的 503 人，平均只降了 0.06 分，而且早期给分就偏低。
              </p>
              <p>
                顺着数字，低分主要落在哪里已经很清楚了：新来的主力、看番更多的群体、弃番记录和冷门新番。<strong>接下来翻开评论本身，这些年大家给低分时都在骂什么？观众心里的评分尺度，是不是也变严了？</strong>
              </p>
            </div>
          </div>

          <div className={c.ledgerWrap}>
            <p className={c.ledgerKicker}>观众与打分行为的四个观察</p>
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
