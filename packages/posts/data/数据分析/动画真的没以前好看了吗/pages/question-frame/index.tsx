import { Eyebrow, PageLayout, Section } from '@blog/mdx-slide';
import { PageTitle } from '../../components/page-title';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import sharedStyles from '../shared.jss';
import styles from './style.jss';

const layers = [
  {
    tag: '01 · 动画',
    sub: '片子本身',
    color: blueColor,
    title: '每年播出了什么样的动画？',
    detail: (
      <>
        光看分数，很难判断动画本身有没有变差。我们可以看看这些年动画的<strong>题材、改编来源、篇幅和制作公司</strong>有哪些变化，也可以拿<strong>同一部动画</strong>比比早晚两期的评价。
      </>
    ),
  },
  {
    tag: '02 · 观众',
    sub: '谁在打分',
    color: accentColor,
    title: '是谁在看，又是谁留下了分数？',
    detail: (
      <>
        大家看过多少动画、平时怎么追番、弃番后还打不打分，都有差别。翻翻公开短评，看看<strong>追番留评的主力换没换代</strong>，再看看两个时期都在追番的老用户怎么给分。
      </>
    ),
  },
  {
    tag: '03 · 标尺',
    sub: '怎么给分',
    color: warmColor,
    title: '大家看重什么，又愿意给几分？',
    detail: (
      <>
        翻开短评，看看这些年观众<strong>喜欢和讨厌的东西</strong>有没有变。再把短评和分数放在一起看，写下差不多的话时，大家<strong>给的分数还一样吗？</strong>
      </>
    ),
  },
];

export function QuestionFrame() {
  const c = styles.classes;
  return (
    <Section title="先聊清楚问题" className={sharedStyles.classes.page}>
      <PageLayout className={sharedStyles.classes.layout}>
        <div className={c.spread}>
          <div className={c.hero}>
            <Eyebrow>先聊清楚问题</Eyebrow>
            <PageTitle>{'「动画没以前好看」\n到底是在说什么？'}</PageTitle>
            <div className={c.rule} aria-hidden="true" />
            <div className={c.narrative}>
              <p>
                有人说的是烂片变多了，有人说的是广受好评的佳作变少了。也有人觉得动画没怎么变，只是追番的人换了一批，打分比以前严了。
              </p>
              <p>
                <strong>一部动画到底好不好看，没法直接算出来。</strong>
                不过，我们可以翻翻 Bangumi 上的评分和短评，看看这几种说法各有多少依据。
              </p>
            </div>
          </div>

          <div className={c.layersWrap}>
            <p className={c.kicker}>哪些因素会影响一部动画的评分？</p>
            <ul className={c.layers}>
              {layers.map(item => (
                <li key={item.tag} className={c.row}>
                  <div className={c.badge}>
                    <span className={c.layerTag} style={{ color: item.color }}>{item.tag}</span>
                    <span className={c.layerSub}>{item.sub}</span>
                  </div>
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
