import { Bar, Chart, Group, Line } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import cases from '../reevaluation-cases.json';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';

const { dimensions, n, rising, falling, charReasonUp } = cases.byWork;
const rowHeight = 81;
const barWidth = 450;
const scale = (pct: number) => pct * barWidth / 50;

export function CriticismByWork() {
  const c = s2.classes;
  return (
    <AnalysisPage
      eyebrow="逐部比较低分短评"
      title={`${n} 部老片里，批评剧情和角色的比例涨得最多`}
      description={`两期各有至少 10 条已标注的低分短评才入选。按上页的算法，${charReasonUp} 部的角色批评占比上升。换成按短评算呢？`}
    >
      <div className={c.bodyWideLeft}>
        <figure className={c.panel}>
          <div className={c.panelHeader}>
            <h3>各项批评占低分短评的比例（每部等权）</h3>
            <div className={c.legend}>
              <span><i style={{ color: blueColor }}>■</i> 2009〜2014</span>
              <span><i style={{ color: warmColor }}>■</i> 2020〜2026</span>
            </div>
          </div>
          <Chart width={1120} height={646} className={c.chart} role="img"
            aria-label={dimensions.map(d => `${d.label}从${d.early.toFixed(1)}%到${d.late.toFixed(1)}%，${d.up}部上升`).join('。')}>
            <Group left={135} top={50}>
              <text x={-20} y={-18} textAnchor="end" className={c.svgMuted}>批评理由</text>
              <text x={barWidth + 72} y={-18} className={c.svgMuted}>早期 → 近年</text>
              <text x={797} y={-18} textAnchor="end" className={c.svgMuted}>变化（百分点）</text>
              <text x={963} y={-18} textAnchor="end" className={c.svgMuted}>占比上升的作品</text>
              {dimensions.map((d, index) => {
                const change = d.late - d.early;
                return (
                  <Group key={d.label} top={index * rowHeight}>
                    <Line from={{ x: -130, y: 0 }} to={{ x: 968, y: 0 }} stroke="currentColor" strokeOpacity={0.12} />
                    <text x={-20} y={47} textAnchor="end" className={c.svgLabel}>{d.label}</text>
                    <Bar x={0} y={20} width={scale(d.early)} height={17} rx={3} fill={blueColor} />
                    <Bar x={0} y={43} width={scale(d.late)} height={17} rx={3} fill={warmColor} />
                    <text x={barWidth + 72} y={47} className={c.svgLabel}>
                      {d.early.toFixed(1)}% → {d.late.toFixed(1)}%
                    </text>
                    <text x={797} y={47} textAnchor="end" className={c.svgValue} style={{ fill: change > 0 ? warmColor : accentColor }}>
                      {change > 0 ? '+' : '−'}{Math.abs(change).toFixed(1)}
                    </text>
                    <text x={963} y={47} textAnchor="end" className={c.svgValue}>{d.up} 部</text>
                  </Group>
                );
              })}
            </Group>
          </Chart>
        </figure>
        <aside className={c.insights}>
          <div>
            <strong>近一半的低分短评在批评剧情</strong>
            <p>平均每 100 条低分短评里，批评剧情或节奏的从 38 条增至 49 条。批评角色或感情线的从 18 条增至 25 条。</p>
          </div>
          <div>
            <strong>涨分的作品也有这个现象</strong>
            <p>降分的 {falling.n} 部里，有 {falling.charUp} 部的低分短评更常批评角色。涨分的 {rising.n} 部里，也有 <strong>{rising.charUp} 部</strong>如此。</p>
          </div>
          <p className={c.transition}>刚才先看分数，再翻短评找理由。现在倒过来，遮住分数，让模型再猜一次。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
