import { AnalysisPage } from '../../components/analysis-page';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import styles from './style.jss';

const steps = [
  {
    section: '第一节 · 整体分析',
    tag: '先看分数',
    question: '年度均分到底降了多少？是低分番多了，还是高分番少了？',
    method: '每五年一组，统计各个分数段有多少部动画。再去掉低于 6 分的作品，看看均分还会不会降。',
  },
  {
    section: '第二节 · 作品构成与分化',
    tag: '看 01 · 动画',
    color: blueColor,
    question: '多出来的低分番都在哪类里？热门番和高分番有没有跟着掉？',
    method: '按地区、热度、改编来源、篇幅和制作公司分组，比较各组在 2010〜2014 年和 2020〜2024 年的评分。',
  },
  {
    section: '第三节 · 观众与打分行为',
    tag: '看 02 · 观众',
    color: accentColor,
    question: '追番打分的人换代了吗？十年前和现在都在追番的同一批人，打分低了吗？',
    method: '用 311 万条公开短评，按注册年份和看过部数分组，再单拎出两期都追番的 503 个老账号。',
  },
  {
    section: '第四节 · 评论里的理由与标尺',
    tag: '看 03 · 标尺',
    color: warmColor,
    question: '大家夸和骂的理由变了吗？写着差不多的话，现在是不是打分更低？',
    method: '从七个方面标注 117 万条短评里的褒贬理由。再让模型只看文字猜分，比较两期猜分相同的短评实际打了几分。',
  },
  {
    section: '第五节 · 同一部动画，不同时期怎么评？',
    tag: '拿老片验一验',
    question: '如果动画本身没有变，评分还会下降吗？',
    method: '挑出早晚两期都有不少短评的 1,339 部老动画，每部只跟自己比，看看分数和评价理由怎么变。',
  },
];

export function AnalysisPlan() {
  const c = styles.classes;
  return (
    <AnalysisPage
      eyebrow="分析思路"
      title="动画和观众都在变，该怎么比？"
      description="先比较不同年份播出的动画，再看谁在打分、短评里写了什么。最后翻出当年的片单，比比早年和近年的观众给同一部动画打了几分。"
      note="算年度均分时，只有两三个人打过分的动画，要不要也算进去？"
    >
      <div className={c.wrap}>
        <table className={c.table}>
          <thead>
            <tr>
              <th scope="col" className={c.chapterCell}>章节</th>
              <th scope="col" className={c.questionCell}>这一节想弄清什么</th>
              <th scope="col" className={c.methodCell}>具体怎么看</th>
            </tr>
          </thead>
          <tbody>
            {steps.map(row => (
              <tr key={row.section}>
                <td className={c.chapterCell}>
                  <strong className={c.sectionName}>{row.section}</strong>
                  <span className={c.tag} style={row.color ? { color: row.color } : undefined}>{row.tag}</span>
                </td>
                <td className={c.questionCell}>{row.question}</td>
                <td className={c.methodCell}>{row.method}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AnalysisPage>
  );
}
