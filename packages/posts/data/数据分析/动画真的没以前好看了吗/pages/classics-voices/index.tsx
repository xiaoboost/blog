import { AnalysisPage } from '../../components/analysis-page';
import { ReviewQuote } from '../classics-divergence';
import styles from '../classics-divergence/style.jss';
import data from '../reevaluation-cases.json';
import ending from '../section5-ending.json';
import { blueColor, warmColor } from '../section2-colors';

export function ToradoraVoices() {
  const c = styles.classes;
  const { character, periods, quotes, genderScores, violenceOrImbalance } = data.toradora;
  const [early, late] = ending.prediction.toradoraSeven;
  const n = character.reduce((sum, row) => sum + row.n, 0);
  const share = (row: (typeof character)[number]) => row.count / row.n * 100;

  return (
    <AnalysisPage
      eyebrow="番外 · 《龙与虎》"
      title="龙儿对大河好，是温柔，还是太委屈自己？"
      description={`这次不限字数，重读《龙与虎》全部 ${n} 条 1〜6 分短评。批评角色或感情线的比例从早年的 ${share(character[0]).toFixed(1)}% 升到了近年的 ${share(character[2]).toFixed(1)}%。`}
    >
      <div className={c.toradora}>
        <figure className={c.torPanel}>
          <h3>《龙与虎》的均分和角色批评占比</h3>
          <div className={c.trackHead}><span>记录年份</span><span>均分</span><span>批评角色或感情线的低分短评占比</span></div>
          {character.map(row => {
            const pct = share(row);
            return (
              <div key={row.period} className={c.trackRow}>
                <span>{row.period}</span>
                <span>{row.mean.toFixed(2)}</span>
                <div className={c.track} aria-hidden="true"><span style={{ width: `${pct}%`, background: warmColor }} /></div>
                <strong>{row.count}/{row.n} · {pct.toFixed(1)}%</strong>
              </div>
            );
          })}
          <figcaption>
            全部带分短评的均分降了 {(periods[0].mean - periods[1].mean).toFixed(2)} 分。只看模型猜 7 分的短评，早年 {early.n} 条，均分 {early.mean.toFixed(2)}。近年 {late.n} 条，均分 {late.mean.toFixed(2)}。
          </figcaption>
          <div className={c.gender}>
            <h3>直接写到男女对立的有几条？</h3>
            <p>近年全部 {periods[1].n.toLocaleString('zh-CN')} 条带分短评里，<strong>{genderScores.length} 条</strong>写了“男女对立”或“性别对立”，打分分别是 {genderScores.join('、')} 分。其中两条还在替傲娇辩护。</p>
          </div>
        </figure>
        <div className={c.voices}>
          {quotes.map(q => <ReviewQuote key={q.id} quote={q} color={q.date < '2015' ? blueColor : warmColor} />)}
          <p className={c.findings}>早在 2014 年，就有人嫌龙儿太委屈自己。经 AI 逐条复核，近年这 {character[2].count} 条角色批评里，有 <strong>{violenceOrImbalance} 条</strong>明确提到了暴力或两人相处不对等。</p>
        </div>
      </div>
    </AnalysisPage>
  );
}
