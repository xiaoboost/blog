import { AxisBottom, AxisLeft, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section3-data.json';

const gapSeries = data.newVsClassicGap.sameUserGap;
const fixedSeries = data.newVsClassicGap.fixedVsNew;

// Top chart: Mean score on NEW (aired within 1y) vs CLASSIC (aired 10+ y earlier) by comment year
const w1 = 1120;
const h1 = 315;
const m1 = { top: 24, right: 36, bottom: 40, left: 62 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const xG = scaleBand({ domain: gapSeries.map(r => r.year), range: [0, pw1], padding: 0.14 });
const yG = scaleLinear({ domain: [6.0, 8.4], range: [ph1, 0] });

// Bottom side-by-side charts: Fixed 1995-2009 classic pool vs Airing new anime (9-10% left, 1-2% right)
const w2 = 540;
const h2 = 275;
const m2 = { top: 28, right: 112, bottom: 40, left: 54 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const xF = scaleBand({ domain: fixedSeries.map(r => r.year), range: [0, pw2], padding: 0.14 });
const y910 = scaleLinear({ domain: [0, 44], range: [ph2, 0] });
const y12 = scaleLinear({ domain: [0, 5], range: [ph2, 0] });

const g2011 = gapSeries[0];
const g2025 = gapSeries[gapSeries.length - 1];

export function NewVsClassicGap() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="新老对照"
      title="同一批观众，对新老番的落差拉到整整 1 分"
      description="对比每个评论年份里当季新番与老番的打分：面对固定的 1995〜2009 经典池，近年观众依然大方给出高分。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>10+ 年前老番 vs 当季新番均分（标注为同一人分数差）</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={28} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 28, y: 7 }} stroke={blueColor} strokeWidth={3.5} />
                    <Circle cx={14} cy={7} r={3.5} fill={blueColor} />
                  </Chart>
                  10+ 年前老番
                </span>
                <span>
                  <Chart width={28} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 28, y: 7 }} stroke={warmColor} strokeWidth={3.5} />
                    <Circle cx={14} cy={7} r={3.5} fill={warmColor} />
                  </Chart>
                  当季新番
                </span>
              </div>
            </div>
            <Chart
              width={w1}
              height={h1}
              className={c.chart}
              role="img"
              aria-label="2011至2025年按评论年份统计的10年前老番与当季新番均分双折线图，同人落差从0.73扩大至0.99分"
            >
              <Group left={m1.left} top={m1.top}>
                <GridRows scale={yG} tickValues={[6.5, 7.0, 7.5, 8.0]} width={pw1} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yG} tickValues={[6.5, 7.0, 7.5, 8.0]} tickFormat={v => Number(v).toFixed(1)} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={xG} tickValues={[2011, 2014, 2017, 2020, 2023, 2025]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                <LinePath data={gapSeries} x={r => (xG(r.year) ?? 0) + xG.bandwidth() / 2} y={r => yG(r.classicMean)} stroke={blueColor} strokeWidth={3.5} />
                <LinePath data={gapSeries} x={r => (xG(r.year) ?? 0) + xG.bandwidth() / 2} y={r => yG(r.newMean)} stroke={warmColor} strokeWidth={3.5} />

                {[g2011, gapSeries[5], g2025].map((r) => {
                  const cx = (xG(r.year) ?? 0) + xG.bandwidth() / 2;
                  const yC = yG(r.classicMean);
                  const yN = yG(r.newMean);
                  const anchor = r.year === 2011 ? 'start' : r.year === 2025 ? 'end' : 'middle';
                  const dx = r.year === 2011 ? 10 : r.year === 2025 ? -10 : 0;
                  const ly = r.year === 2011 ? yN - 10 : (yC + yN) / 2;
                  return (
                    <Group key={r.year}>
                      <Line from={{ x: cx, y: yC + 5 }} to={{ x: cx, y: yN - 5 }} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="3 3" />
                      <Circle cx={cx} cy={yC} r={4.5} fill={blueColor} />
                      <Circle cx={cx} cy={yN} r={4.5} fill={warmColor} />
                      <text x={cx + dx} y={ly} dy="0.33em" textAnchor={anchor} className={`${c.svgValue} ${c.svgHalo}`} style={{ fontSize: 18 }}>
                        +{r.sameUserGap.toFixed(2)}
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minHeight: 0 }}>
            <div className={c.panelHeader} style={{ marginBottom: 2 }}>
              <h3 style={{ fontSize: 25, margin: 0 }}>锁死 1995〜2009 经典老番池（≥1,000 票）vs 当季新番</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 28, flex: 1, minHeight: 0 }}>
              <figure className={c.panel}>
                <Chart width={w2} height={h2} className={c.chart} role="img" aria-label="2010至2025年固定经典老番池与当季新番的9至10分占比对比，经典池十年稳在32%至35%">
                  <Group left={m2.left} top={m2.top}>
                    <text x={0} y={-8} className={c.svgMuted} style={{ fill: blueColor, fontWeight: 600, fontSize: 18 }}>9〜10 分占比</text>
                    <GridRows scale={y910} tickValues={[0, 15, 30, 45]} width={pw2} stroke="currentColor" strokeOpacity={0.1} />
                    <AxisLeft scale={y910} tickValues={[0, 15, 30]} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                    <AxisBottom top={ph2} scale={xF} tickValues={[2010, 2015, 2020, 2025]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />
                    <LinePath data={fixedSeries} x={r => (xF(r.year) ?? 0) + xF.bandwidth() / 2} y={r => y910(r.classic910)} stroke={blueColor} strokeWidth={3.5} />
                    <LinePath data={fixedSeries} x={r => (xF(r.year) ?? 0) + xF.bandwidth() / 2} y={r => y910(r.new910)} stroke={warmColor} strokeWidth={3.5} />
                    <text x={pw2 + 8} y={y910(fixedSeries[fixedSeries.length - 1].classic910)} dy="0.33em" textAnchor="start" className={c.svgValue} style={{ fill: blueColor, fontSize: 17 }}>
                      经典 {fixedSeries[fixedSeries.length - 1].classic910.toFixed(1)}%
                    </text>
                    <text x={pw2 + 8} y={y910(fixedSeries[fixedSeries.length - 1].new910)} dy="0.33em" textAnchor="start" className={c.svgValue} style={{ fill: warmColor, fontSize: 17 }}>
                      新番 {fixedSeries[fixedSeries.length - 1].new910.toFixed(1)}%
                    </text>
                  </Group>
                </Chart>
              </figure>

              <figure className={c.panel}>
                <Chart width={w2} height={h2} className={c.chart} role="img" aria-label="2010至2025年固定经典老番池与当季新番的1至2分占比对比，经典池压在1%上下，新番飙至4.3%">
                  <Group left={m2.left} top={m2.top}>
                    <text x={0} y={-8} className={c.svgMuted} style={{ fill: warmColor, fontWeight: 600, fontSize: 18 }}>1〜2 分占比</text>
                    <GridRows scale={y12} tickValues={[0, 2, 4]} width={pw2} stroke="currentColor" strokeOpacity={0.1} />
                    <AxisLeft scale={y12} tickValues={[0, 2, 4]} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                    <AxisBottom top={ph2} scale={xF} tickValues={[2010, 2015, 2020, 2025]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />
                    <LinePath data={fixedSeries} x={r => (xF(r.year) ?? 0) + xF.bandwidth() / 2} y={r => y12(r.classic12)} stroke={blueColor} strokeWidth={3.5} />
                    <LinePath data={fixedSeries} x={r => (xF(r.year) ?? 0) + xF.bandwidth() / 2} y={r => y12(r.new12)} stroke={warmColor} strokeWidth={3.5} />
                    <text x={pw2 + 8} y={y12(fixedSeries[fixedSeries.length - 1].new12)} dy="0.33em" textAnchor="start" className={c.svgValue} style={{ fill: warmColor, fontSize: 17 }}>
                      新番 {fixedSeries[fixedSeries.length - 1].new12.toFixed(1)}%
                    </text>
                    <text x={pw2 + 8} y={y12(fixedSeries[fixedSeries.length - 1].classic12)} dy="0.33em" textAnchor="start" className={c.svgValue} style={{ fill: blueColor, fontSize: 17 }}>
                      经典 {fixedSeries[fixedSeries.length - 1].classic12.toFixed(1)}%
                    </text>
                  </Group>
                </Chart>
              </figure>
            </div>
          </div>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>同一人给新老番的分数差扩到 1 分</strong>
            <p>
              追踪同一年里既评当季新番、又补 10+ 年前老番的同一批用户：2011〜2012 年同一人给老番平均多打 <strong>+0.73〜+0.83 分</strong>，2015 年后稳步拉大到 <span className={c.highlightWarm}>+0.94〜+1.05 分</span>（2025 年 5,741 人均值为 +0.99 分）。
            </p>
          </div>
          <div>
            <strong>经典池照样给高分，极化集中在新番</strong>
            <p>
              锁死 1995〜2009 经典老番池，2015〜2025 整整十年 9〜10 分稳在 <strong>32%〜35%</strong>，1〜2 分压在 <strong>1%</strong> 上下；剧烈的 1〜2 分激增（4.3%）与高分缩水（6.7%），高度集中在近年新番上。
            </p>
          </div>
          <p className={c.transition}>观众侧的量化排查到这里已见底，下一页把第三节的结论收拢，准备翻开评论原文。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
