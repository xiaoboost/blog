import { AnalysisPage } from '../../components/analysis-page';
import s2 from '../section2.jss';
import s4 from '../section4.jss';
import data from '../section4-data.json';

const dimTable = [
  { name: '剧情节奏', pos: '剧本扎实、伏笔回收、收尾干脆', neg: '逻辑硬伤、降智、拖沓或烂尾' },
  { name: '制作视听', pos: '作画精良、分镜演出、配乐声优', neg: '作画崩坏、贫穷 PPT、3D 违和' },
  { name: '角色情感', pos: '人设讨喜、群像鲜活、催泪燃点', neg: '人物扁平、OOC、性格或三观不适' },
  { name: '轻松趣味', pos: '搞笑下饭、治愈舒服、观感爽快', neg: '无聊乏味、白开水、尴尬劝退' },
  { name: '创意新意', pos: '设定新颖、立意深刻、独特美学', neg: '厕纸流水线、套路同质化、工业糖精' },
  { name: '改编系列', pos: '还原到位、超越前作、系列情怀', neg: '删减魔改、续作落差、不如原作' },
  { name: '场外情绪', pos: '纯吹捧、厨力打卡、玩梗应援', neg: '制作组/社区风波、纯发泄骂街' },
];

export function ReviewScope() {
  const c = s2.classes;
  const s = s4.classes;

  return (
    <AnalysisPage
      eyebrow="样本与方法"
      title="短评里夸什么、骂什么？分七个方面看"
      description="从 311 万条公开短评里选出 117 万条带分短评，让模型逐条标出观众夸了什么、批评了什么。一条短评可以提到好几个方面。"
    >
      <div className={c.bodyWideLeft}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: '0 0 auto', margin: 'auto 0' }}>
            <div className={c.panelHeader} style={{ marginBottom: 14 }}>
              <h3>好评与差评共用的七维分类标准</h3>
            </div>
            <table className={s.dimTable}>
              <thead>
                <tr>
                  <th style={{ width: '16%' }}>维度</th>
                  <th className={s.dimPosHead} style={{ width: '42%' }}>好评时通常在夸</th>
                  <th className={s.dimNegHead} style={{ width: '42%' }}>差评时通常在骂</th>
                </tr>
              </thead>
              <tbody>
                {dimTable.map(row => (
                  <tr key={row.name}>
                    <td className={s.dimName}>{row.name}</td>
                    <td>{row.pos}</td>
                    <td>{row.neg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        </div>

        <aside className={c.insights} style={{ gap: 32 }}>
          <div>
            <strong>打了 8 分，喜欢哪一点？</strong>
            <p>
              有人喜欢故事，有人喜欢角色。下面能看到的，是愿意在 Bangumi 写短评的观众给出的理由。
            </p>
          </div>
          <div>
            <strong>反过来，能从短评猜出几分？</strong>
            <p>
              遮住评分、片名、年份和账号，去掉写明分数的短评。模型猜的分数和实际打分平均差 <strong>{data.meta.auditMAE.toFixed(2)}&nbsp;分</strong>。同样猜成 7 分，两人未必一样喜欢。
            </p>
          </div>
          <p className={c.transition}>先翻翻十几年前的短评。那时大家写起短评来，跟今天有什么不同？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
