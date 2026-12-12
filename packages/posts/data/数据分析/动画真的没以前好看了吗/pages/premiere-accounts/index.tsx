import { AnalysisPage } from '../../components/analysis-page';
import { accentColor, mutedColor, warmColor } from '../section2-colors';
import data from '../section3-data.json';
import sectionStyles from '../section2.jss';
import styles from './style.jss';

const [main, stricter] = data.premiereAccounts;
const rows = [
  { label: '各期的全部留评者', group: main.all },
  { label: '两期都留评的同一批人', group: main.paired },
];
const counts = main.pairedChangeCounts;
const changeGroups = [
  { label: '下降至少 0.5 分', count: counts.downAtLeastHalf, color: warmColor },
  { label: '变化不到 0.5 分', count: counts.underHalf, color: mutedColor },
  { label: '上升至少 0.5 分', count: counts.upAtLeastHalf, color: accentColor },
];
const changed = counts.downAtLeastHalf + counts.upAtLeastHalf;

export function PremiereAccounts() {
  const c = sectionStyles.classes;
  const s = styles.classes;

  return (
    <AnalysisPage
      eyebrow="同一批账号的前后对照"
      title={`相隔十年，同一批人给新番的平均分`}
      description={<>
        分别看 2010〜2014 年和 2020〜2024 年。每期至少评过 {main.minTitles} 部日本 TV 新番才入选，只算首播当年更新的带分短评。
        <br />
        先算每个人的均分。第一行按两期各自的名单算，第二行只看两份名单里都有的 {main.paired.earlyUsers} 人。
      </>}
    >
      <div className={c.body}>
        <div className={s.comparison}>
          <table className={s.table}>
            <caption>首播当年留评者的平均分</caption>
            <thead>
              <tr><th scope="col">比较对象</th><th scope="col">2010〜2014</th><th scope="col">2020〜2024</th><th scope="col">变化</th></tr>
            </thead>
            <tbody>
              {rows.map(({ label, group }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{group.earlyMean.toFixed(2)}<small>{group.earlyUsers.toLocaleString('zh-CN')} 人</small></td>
                  <td>{group.lateMean.toFixed(2)}<small>{group.lateUsers.toLocaleString('zh-CN')} 人</small></td>
                  <td className={c.highlightWarm}>{group.change.toFixed(2).replace('-', '−')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <figure className={s.distribution}>
            <figcaption>把这 {main.paired.earlyUsers} 人逐个比较，后期均分变了多少？</figcaption>
            <ul className={s.bands}>
              {changeGroups.map(({ label, count, color }) => (
                <li key={label} style={{ flexGrow: count, borderTopColor: color }}>
                  <span>{label}</span>
                  <strong>{count} 人</strong>
                  <small>{(100 * count / main.paired.earlyUsers).toFixed(1)}%</small>
                </li>
              ))}
            </ul>
          </figure>
        </div>
        <aside className={c.insights}>
          <div>
            <strong>这批人早年的打分就偏低</strong>
            <p>两期都留下记录的 {main.paired.earlyUsers} 人，早期均分为 {main.paired.earlyMean.toFixed(2)}，已低于当期全部留评者的 {main.all.earlyMean.toFixed(2)}。只看他们，可以比较同一批人前后的给分情况。</p>
          </div>
          <div>
            <strong>平均只降了 {Math.abs(main.paired.change).toFixed(2)} 分，个人有升有降</strong>
            <p>有 {changed} 人前后相差至少半分，上升和下降的人数接近。把门槛提到每期至少 {stricter.minTitles} 部，剩下的 {stricter.paired.earlyUsers} 人平均也只降了 {Math.abs(stricter.paired.change).toFixed(2)} 分。与上一页按作品等权不同，这里算的是每人各自挑着追的新番，两期看的作品构成也有差别。</p>
          </div>
          <p className={c.transition}>回到更广的留评人群，看过动画较多的用户，给分有什么不同？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
