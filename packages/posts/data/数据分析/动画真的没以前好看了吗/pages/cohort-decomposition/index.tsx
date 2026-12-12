import { AxisBottom, AxisLeft, Bar, Chart, Circle, GridRows, Group, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section3-data.json';

const shareRows = data.decomposition.realtimeEraShare;
const meanRows = data.decomposition.annualEraMeans;

const eras = [
  { key: '08-14', label: '2008〜2014 注册', color: blueColor },
  { key: '15-19', label: '2015〜2019 注册', color: accentColor },
  { key: '20-26', label: '2020〜2026 注册', color: warmColor },
] as const;

// Top chart: 100% stacked bar of real-time JP TV comments by registration era (2010-2025)
const w1 = 1120;
const h1 = 278;
const m1 = { top: 18, right: 86, bottom: 38, left: 62 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const x1 = scaleBand({ domain: shareRows.map(r => r.year), range: [0, pw1], padding: 0.22 });
const y1 = scaleLinear({ domain: [0, 100], range: [ph1, 0] });

// Bottom chart: 3-era annual equal-weighted mean on identical JP TV works (2010-2025)
const w2 = 1120;
const h2 = 312;
const m2 = { top: 26, right: 152, bottom: 38, left: 62 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const x2 = scaleBand({ domain: meanRows.map(r => r.year), range: [0, pw2], padding: 0.12 });
const y2 = scaleLinear({ domain: [5.4, 7.2], range: [ph2, 0] });

const lastShare = shareRows[shareRows.length - 1];
const peak08 = meanRows.find(r => r.year === 2011)!;
const lastMean = meanRows[meanRows.length - 1];
const lastMeanX = (x2(lastMean.year) ?? 0) + x2.bandwidth() / 2;
const endAnchorY = y2(lastMean.m08);

export function CohortDecomposition() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="人群换代"
      title="追番主力已换代，三代人对近年作品的均分接近"
      description="两图都按日本 TV 的首播年排列。上图看播出前后谁在留评，下图纳入后来的补评，逐部比较三代人的打分。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>播出前后的带分短评，分别由谁写下？</h3>
              <div className={c.legend}>
                {eras.map(e => (
                  <span key={e.key}>
                    <Chart width={16} height={14} aria-hidden="true">
                      <Bar x={1} y={2} width={14} height={10} rx={2} fill={e.color} />
                    </Chart>
                    {e.label}
                  </span>
                ))}
              </div>
            </div>
            <Chart
              width={w1}
              height={h1}
              className={c.chart}
              role="img"
              aria-label="2010至2025年日本TV当季追番短评的注册世代占比堆叠柱状图，2020至2026注册新用户升至81.2%，初代老用户降至5.0%"
            >
              <Group left={m1.left} top={m1.top}>
                <GridRows scale={y1} tickValues={[0, 50, 100]} width={pw1} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={y1} tickValues={[0, 50, 100]} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={x1} tickValues={[2010, 2013, 2016, 2019, 2022, 2025]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />

                {shareRows.map((r) => {
                  const bx = x1(r.year) ?? 0;
                  const bw = x1.bandwidth();
                  const y08Top = y1(r.s08);
                  const y15Top = y1(r.s08 + r.s15);
                  return (
                    <Group key={r.year}>
                      {r.s08 > 0 && (
                        <Bar x={bx} y={y08Top} width={bw} height={ph1 - y08Top} fill={blueColor} fillOpacity={0.86} />
                      )}
                      {r.s15 > 0 && (
                        <Bar x={bx} y={y15Top} width={bw} height={y08Top - y15Top} fill={accentColor} fillOpacity={0.84} />
                      )}
                      {r.s20 > 0 && (
                        <Bar x={bx} y={0} width={bw} height={y15Top} fill={warmColor} fillOpacity={0.88} />
                      )}
                    </Group>
                  );
                })}

                <text x={pw1 + 10} y={y1(100 - lastShare.s20 / 2)} dy="0.33em" className={c.svgValue} style={{ fill: warmColor, fontSize: 18 }}>
                  {lastShare.s20.toFixed(1)}%
                </text>
                <text x={pw1 + 10} y={y1(lastShare.s08 + lastShare.s15 / 2) - 5} dy="0.33em" className={c.svgValue} style={{ fill: accentColor, fontSize: 18 }}>
                  {lastShare.s15.toFixed(1)}%
                </text>
                <text x={pw1 + 10} y={y1(lastShare.s08 / 2) + 5} dy="0.33em" className={c.svgValue} style={{ fill: blueColor, fontSize: 18 }}>
                  {lastShare.s08.toFixed(1)}%
                </text>
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>按首播年分组，三代人给同批作品的均分</h3>
              <span className={c.legend} style={{ fontSize: 19 }}>含补评 · 每代每部至少 5 条</span>
            </div>
            <Chart
              width={w2}
              height={h2}
              className={c.chart}
              role="img"
              aria-label="按日本TV首播年比较三代用户的均分，包含后来的补评，2025年首播作品的三组均分都约为5.6分"
            >
              <Group left={m2.left} top={m2.top}>
                <GridRows scale={y2} tickValues={[5.5, 6.0, 6.5, 7.0]} width={pw2} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={y2} tickValues={[5.5, 6.0, 6.5, 7.0]} tickFormat={v => Number(v).toFixed(1)} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph2} scale={x2} tickValues={[2010, 2013, 2016, 2019, 2022, 2025]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />

                <LinePath data={meanRows} x={r => (x2(r.year) ?? 0) + x2.bandwidth() / 2} y={r => y2(r.m08)} stroke={blueColor} strokeWidth={3.5} />
                <LinePath data={meanRows} x={r => (x2(r.year) ?? 0) + x2.bandwidth() / 2} y={r => y2(r.m15)} stroke={accentColor} strokeWidth={3.2} />
                <LinePath data={meanRows} x={r => (x2(r.year) ?? 0) + x2.bandwidth() / 2} y={r => y2(r.m20)} stroke={warmColor} strokeWidth={3.5} />

                <Circle cx={(x2(peak08.year) ?? 0) + x2.bandwidth() / 2} cy={y2(peak08.m08)} r={4.5} fill={blueColor} />
                <text x={(x2(peak08.year) ?? 0) + x2.bandwidth() / 2} y={y2(peak08.m08) - 12} textAnchor="middle" className={`${c.svgValue} ${c.svgHalo}`} style={{ fill: blueColor, fontSize: 18 }}>
                  {peak08.m08.toFixed(2)}
                </text>

                <Circle cx={lastMeanX} cy={y2(lastMean.m08)} r={4.5} fill={blueColor} />
                <Circle cx={lastMeanX} cy={y2(lastMean.m20)} r={4.5} fill={warmColor} />
                <Circle cx={lastMeanX} cy={y2(lastMean.m15)} r={4.5} fill={accentColor} />

                <text x={lastMeanX + 12} y={endAnchorY - 22} dy="0.33em" className={c.svgValue} style={{ fill: blueColor, fontSize: 17 }}>
                  08〜14：{lastMean.m08.toFixed(2)}
                </text>
                <text x={lastMeanX + 12} y={endAnchorY} dy="0.33em" className={c.svgValue} style={{ fill: warmColor, fontSize: 17 }}>
                  20〜26：{lastMean.m20.toFixed(2)}
                </text>
                <text x={lastMeanX + 12} y={endAnchorY + 22} dy="0.33em" className={c.svgValue} style={{ fill: accentColor, fontSize: 17 }}>
                  15〜19：{lastMean.m15.toFixed(2)}
                </text>
              </Group>
            </Chart>
          </figure>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>近年追番短评主要来自新用户</strong>
            <p>
              对 2025 年首播的作品，<span className={c.highlightWarm}>81.2%</span> 的追番短评由 2020 年起注册的用户写下。2008〜2014 年注册的账号占 5.0%。
            </p>
          </div>
          <div>
            <strong>同一部作品，可以在不同年份被评价</strong>
            <p>
              例如，2022 年注册的人也能评价 2010 年的作品。对 2025 年首播、三代都评过的 {lastMean.n} 部作品，三组给出的均分都在 <strong>5.6 分左右</strong>，每部作品权重相同。
            </p>
          </div>
          <p className={c.transition}>如果专看早晚两个时期都在评价当年新番的同一批账号，他们的均分降了多少？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
