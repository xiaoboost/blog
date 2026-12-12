import { Bar, Chart, Circle, Group, Line, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import ending from '../section5-ending.json';

const { pool, minimum, bands } = ending.prediction;
const seven = bands.find(b => b.prediction === 7)!;
const drop = (band: (typeof bands)[number]) => (band.early - band.late).toFixed(2);
const x = scaleLinear({ domain: [6, 10], range: [272, 913] });
const start = 69;
const step = 87;
const end = start + step * bands.length;

export function SameWorkPrediction() {
  const c = s2.classes;
  return (
    <AnalysisPage
      eyebrow="同一部动画，再做一次遮分测试"
      title="同一部动画，模型都猜 7 分，观众打了几分？"
      description={`从 ${pool.toLocaleString('zh-CN')} 部老片中按模型猜分分档。同一部动画在同一档里，两期各有至少 ${minimum} 条短评才入选，每部作品等权。`}
    >
      <div className={c.bodyWideLeft}>
        <figure className={c.panel}>
          <div className={c.panelHeader}>
            <h3>模型猜分相同的短评，两期实际均分差多少？</h3>
            <div className={c.legend}>
              <span><i style={{ color: blueColor }}>●</i> 2009〜2014</span>
              <span><i style={{ color: warmColor }}>●</i> 2020〜2026</span>
            </div>
          </div>
          <Chart width={1120} height={640} className={c.chart} role="img"
            aria-label={bands.map(b => `模型猜 ${b.prediction} 分，实际均分从 ${b.early.toFixed(2)} 到 ${b.late.toFixed(2)}，${b.works} 部里 ${b.down} 部更低`).join('。')}>
            <text x={64} y={42} textAnchor="middle" className={c.svgMuted}>模型猜分</text>
            <text x={176} y={42} textAnchor="middle" className={c.svgMuted}>作品数</text>
            <text x={1030} y={42} textAnchor="middle" className={c.svgMuted}>近年均分更低</text>
            {[6, 7, 8, 9, 10].map(tick => (
              <Group key={tick} left={x(tick)}>
                <text x={0} y={42} textAnchor="middle" className={c.svgMuted}>{tick} 分</text>
                <Line from={{ x: 0, y: start }} to={{ x: 0, y: end }} stroke="currentColor" strokeOpacity={0.1} />
              </Group>
            ))}
            {bands.map((b, i) => {
              const focus = b.prediction === seven.prediction;
              const y = step / 2;
              const score = { fontSize: focus ? 26 : 23, fontWeight: focus ? 700 : 600 };
              const earlyX = x(b.early);
              const lateX = x(b.late);
              const earlyRight = earlyX > lateX;
              return (
                <Group key={b.prediction} top={start + step * i}>
                  {focus && <Bar x={0} y={1} width={1120} height={step - 2} fill={warmColor} fillOpacity={0.1} />}
                  <Line from={{ x: 0, y: 0 }} to={{ x: 1120, y: 0 }} stroke="currentColor" strokeOpacity={0.12} />
                  <text x={64} y={y + 8} textAnchor="middle" className={c.svgValue} style={score}>{b.prediction} 分</text>
                  <text x={176} y={y + 8} textAnchor="middle" className={c.svgLabel} style={{ fontWeight: focus ? 700 : 400 }}>{b.works} 部</text>
                  <Line from={{ x: earlyX, y }} to={{ x: lateX, y }} stroke="currentColor" strokeOpacity={0.36} strokeWidth={focus ? 5 : 3} />
                  <Circle cx={earlyX} cy={y} r={focus ? 11 : 9} fill={blueColor} />
                  <Circle cx={lateX} cy={y} r={focus ? 11 : 9} fill={warmColor} />
                  <text x={earlyX + (earlyRight ? 18 : -18)} y={y + 8} textAnchor={earlyRight ? 'start' : 'end'}
                    className={c.svgHalo} style={{ ...score, fill: blueColor }}>{b.early.toFixed(2)}</text>
                  <text x={lateX + (earlyRight ? -18 : 18)} y={y + 8} textAnchor={earlyRight ? 'end' : 'start'}
                    className={c.svgHalo} style={{ ...score, fill: warmColor }}>{b.late.toFixed(2)}</text>
                  <text x={1030} y={y + 8} textAnchor="middle" className={c.svgValue}
                    style={{ ...score, fill: focus ? warmColor : undefined }}>{b.down} 部</text>
                </Group>
              );
            })}
          </Chart>
        </figure>
        <aside className={c.insights}>
          <div>
            <strong>同样猜 7 分，实际差了近 0.3 分</strong>
            <p>这档有 {seven.works} 部老片。早年观众平均打了 <strong>{seven.early.toFixed(2)} 分</strong>，近年打了 <strong className={c.highlightWarm}>{seven.late.toFixed(2)} 分</strong>。</p>
          </div>
          <div>
            <strong>有多少部老片掉了分？</strong>
            <p>逐部比较两期的均分，有 <strong className={c.highlightWarm}>{seven.down} 部</strong>近年得分更低，占这一档的 {(100 * seven.down / seven.works).toFixed(1)}%。</p>
          </div>
          <div>
            <strong>其余五档也都降了</strong>
            <p>猜 5 分这档降了 {drop(bands[0])} 分，降幅最大。<br />往上每高一档，分差就小一点。</p>
          </div>
        </aside>
      </div>
    </AnalysisPage>
  );
}
