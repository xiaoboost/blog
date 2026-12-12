import { AxisBottom, AxisLeft, Bar, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, mutedColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section4-data.json';

const lenRows = data.styleShift.annualLength;
const styleRows = data.styleShift.eraStyle;

// Top chart: avg comment length + >=50 chars share (2010-2025)
const w1 = 1120;
const h1 = 290;
const m1 = { top: 24, right: 82, bottom: 38, left: 66 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const x1 = scaleBand({ domain: lenRows.map(r => r.year), range: [0, pw1], padding: 0.24 });
const yLen = scaleLinear({ domain: [0, 68], range: [ph1, 0] });
const yPct = scaleLinear({ domain: [0, 31], range: [ph1, 0] });

// Bottom chart: 3-era writing style 100% horizontal bars + low-score sarcasm callout
const w2 = 1120;
const h2 = 268;
const m2 = { top: 18, right: 170, bottom: 36, left: 132 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const y2 = scaleBand({ domain: styleRows.map(r => r.label), range: [0, ph2], padding: 0.34 });
const x2 = scaleLinear({ domain: [0, 100], range: [0, pw2] });

const lastLen = lenRows[lenRows.length - 1];
const firstLen = lenRows[0];

export function ReviewStyleShift() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="表达载体"
      title="短评越写越长，也越写越像拆项评测"
      description="上图统计 311 万条全量短评的逐年平均字数与长短评占比；下图基于 98.2 万条日本 TV 实时追番短评的全量标注。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>短评平均字数与 ≥50 字占比（2010〜2025）</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={16} height={14} aria-hidden="true">
                    <Bar x={1} y={2} width={14} height={10} rx={2} fill={blueColor} fillOpacity={0.65} />
                  </Chart>
                  平均字数
                </span>
                <span>
                  <Chart width={22} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 22, y: 7 }} stroke={warmColor} strokeWidth={3.5} />
                    <Circle cx={11} cy={7} r={3.5} fill={warmColor} />
                  </Chart>
                  ≥50 字占比
                </span>
              </div>
            </div>
            <Chart
              width={w1}
              height={h1}
              className={c.chart}
              role="img"
              aria-label="2010至2025年短评平均字数从15.3字增至49.6字，50字以上占比从3.1%升至27.5%"
            >
              <Group left={m1.left} top={m1.top}>
                <GridRows scale={yLen} tickValues={[0, 15, 30, 45]} width={pw1} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yLen} tickValues={[0, 15, 30, 45]} tickFormat={v => `${v}字`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={x1} tickValues={[2010, 2013, 2016, 2019, 2022, 2025]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />

                {lenRows.map((r) => {
                  const bx = x1(r.year) ?? 0;
                  const bw = x1.bandwidth();
                  const topY = yLen(r.avgLen);
                  return <Bar key={r.year} x={bx} y={topY} width={bw} height={ph1 - topY} fill={blueColor} fillOpacity={0.45} rx={2} />;
                })}

                <LinePath
                  data={lenRows}
                  x={r => (x1(r.year) ?? 0) + x1.bandwidth() / 2}
                  y={r => yPct(r.ge50Pct)}
                  stroke={warmColor}
                  strokeWidth={3.5}
                />
                {lenRows.map(r => (
                  <Circle key={r.year} cx={(x1(r.year) ?? 0) + x1.bandwidth() / 2} cy={yPct(r.ge50Pct)} r={3.8} fill={warmColor} />
                ))}

                <text x={(x1(firstLen.year) ?? 0) + x1.bandwidth() / 2} y={yPct(firstLen.ge50Pct) - 12} textAnchor="middle" className={`${c.svgValue} ${c.svgHalo}`} style={{ fill: warmColor, fontSize: 17 }}>
                  {firstLen.ge50Pct.toFixed(1)}%
                </text>
                <text x={(x1(lastLen.year) ?? 0) + x1.bandwidth() + 8} y={yPct(lastLen.ge50Pct) - 4} dy="0.33em" className={c.svgValue} style={{ fill: warmColor, fontSize: 18 }}>
                  {lastLen.ge50Pct.toFixed(1)}%
                </text>
                <text x={(x1(lastLen.year) ?? 0) + x1.bandwidth() + 8} y={yLen(lastLen.avgLen) + 6} dy="0.33em" className={c.svgMuted} style={{ fill: blueColor, fontSize: 17, fontWeight: 600 }}>
                  {lastLen.avgLen.toFixed(1)} 字
                </text>
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>三时代短评写作风格构成（右侧附低分段反讽占比）</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={16} height={14} aria-hidden="true">
                    <Bar x={1} y={2} width={14} height={10} rx={2} fill={accentColor} />
                  </Chart>
                  拆项评析
                </span>
                <span>
                  <Chart width={16} height={14} aria-hidden="true">
                    <Bar x={1} y={2} width={14} height={10} rx={2} fill={blueColor} fillOpacity={0.75} />
                  </Chart>
                  主观随感
                </span>
                <span>
                  <Chart width={16} height={14} aria-hidden="true">
                    <Bar x={1} y={2} width={14} height={10} rx={2} fill={mutedColor} fillOpacity={0.85} />
                  </Chart>
                  玩梗/情绪
                </span>
              </div>
            </div>
            <Chart
              width={w2}
              height={h2}
              className={c.chart}
              role="img"
              aria-label="三个时期短评写作风格对比，拆项评析从8.8%升至30.5%，主观随感从67.9%降至51.5%，低分段反讽占比从6.1%升至12.5%"
            >
              <Group left={m2.left} top={m2.top}>
                <AxisBottom top={ph2} scale={x2} tickValues={[0, 25, 50, 75, 100]} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />

                {styleRows.map((r) => {
                  const by = y2(r.label) ?? 0;
                  const bh = y2.bandwidth();
                  const wAna = x2(r.analytic);
                  const wCas = x2(r.casual);
                  const wMem = pw2 - wAna - wCas;
                  return (
                    <Group key={r.era}>
                      <text x={-14} y={by + bh / 2} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 19 }}>
                        {r.label}
                      </text>
                      <Bar x={0} y={by} width={wAna} height={bh} fill={accentColor} fillOpacity={0.88} rx={2} />
                      <Bar x={wAna} y={by} width={wCas} height={bh} fill={blueColor} fillOpacity={0.62} />
                      <Bar x={wAna + wCas} y={by} width={Math.max(0, wMem)} height={bh} fill={mutedColor} fillOpacity={0.72} rx={2} />

                      <text x={wAna / 2} y={by + bh / 2} dy="0.33em" textAnchor="middle" style={{ fill: '#ffffff', fontSize: r.analytic < 12 ? 15 : 18, fontWeight: 600 }}>
                        {r.analytic.toFixed(1)}%
                      </text>
                      <text x={wAna + wCas / 2} y={by + bh / 2} dy="0.33em" textAnchor="middle" style={{ fill: '#ffffff', fontSize: 18, fontWeight: 600 }}>
                        {r.casual.toFixed(1)}%
                      </text>
                      <text x={wAna + wCas + wMem / 2} y={by + bh / 2} dy="0.33em" textAnchor="middle" style={{ fill: '#ffffff', fontSize: 17, fontWeight: 600 }}>
                        {r.meme.toFixed(1)}%
                      </text>

                      <text x={pw2 + 14} y={by + bh / 2} dy="0.33em" className={c.svgMuted} style={{ fontSize: 18, fill: r.era === '20-26' ? warmColor : undefined, fontWeight: r.era === '20-26' ? 600 : 400 }}>
                        低分反讽 {r.lowSar.toFixed(1)}%
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>短评均长翻了三倍</strong>
            <p>
              2010 年短评平均只有 <strong>15.3 字</strong>，超过 50 字的仅占 3.1%。到 2025 年，均长增至 <span className={c.highlightWarm}>49.6 字</span>，≥50 字占比升至 <strong>27.5%</strong>。与此同时，极短评里「补标」「7.5」这类记账式写法也明显增多。
            </p>
          </div>
          <div>
            <strong>拆项评析涨逾三倍，低分反讽翻倍</strong>
            <p>
              早期超过九成短评是随口一写的主观感受或玩梗，拆维度谈作画、剧本和节奏的只占 <strong>8.8%</strong>；近几年拆项评析升至 <span className={c.highlight}>30.5%</span>，1〜6 分短评里的反讽与阴阳怪气也从 <strong>6.1% 升至 12.5%</strong>。
            </p>
          </div>
          <p className={c.transition}>评论越写越细、越来越爱分项拆解。具体拆开来看，这些年大家夸和骂的焦点是怎么变的？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
