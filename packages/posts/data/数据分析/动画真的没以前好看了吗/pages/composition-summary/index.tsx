import { Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import { PageTitle } from '../../components/page-title';
import sharedStyles from '../shared.jss';
import styles from './style.jss';

const ledgerItems = [
  {
    stat: '−0.64',
    tone: 'warm' as const,
    title: '热门番跌得比冷门更狠',
    detail: '1,000〜2,999 票领跌，按票加权同降（7.20 → 6.78），并非尾部稀释。',
  },
  {
    stat: '67%',
    tone: 'warm' as const,
    title: '低分增量来自日本普通 TV',
    detail: '十年低分净增 525 部中占 351 部；里番几乎无增量，国产均分反微升。',
  },
  {
    stat: '81.8%',
    tone: 'accent' as const,
    title: '供给向季番与续作收拢',
    detail: '漫改全面扩容，Web 轻改与纯原创低分居多；8.0+ 续作升至近七成。',
  },
  {
    stat: '10 / 10',
    tone: 'accent' as const,
    title: '主流制作公司全线普跌',
    detail: '10 家主流公司无论扩产还是减产均分全跌，并非个别公司多开所致。',
  },
];

export function CompositionSummary() {
  const c = styles.classes;
  return (
    <Section title="第二节小结" className={sharedStyles.classes.page}>
      <PageLayout className={sharedStyles.classes.layout}>
        <div className={c.spread}>
          <div className={c.hero}>
            <Eyebrow>第二节小结</Eyebrow>
            <PageTitle>{'评分确实在走低\n但单看作品构成还不够'}</PageTitle>
            <div className={c.rule} aria-hidden="true" />
            <div className={c.narrative}>
              <p>
                近十年，日本 TV 动画在 Bangumi 上的均分确实降了。无论按热度、改编来源还是制作公司分组，多数组的均分都在往下走。
              </p>
              <p>
                光看这些数字，很难说清这和<strong>作品本身</strong>有多大关系。毕竟，谁会去补老番、看完习惯给几分，也会影响评分。<strong>十年前和今天，追新番的还是同一批人吗？</strong>
              </p>
            </div>
          </div>

          <div className={c.ledgerWrap}>
            <p className={c.ledgerKicker}>作品构成侧的四个支点 · 2010〜2014 vs 2020〜2024</p>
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
