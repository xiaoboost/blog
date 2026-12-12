import { AxisBottom, AxisLeft, Bar, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, mutedColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section3-data.json';

const att = data.attentionAndTiers.realtimeAttention;
const tiers = data.attentionAndTiers.popTiers;
const periodColors = [blueColor, mutedColor, warmColor];
const periodLabels = ['2010〜2014', '2015〜2019', '2020〜2025'];

// Top chart: Real-time top 10% share (2010-2025)
const w1 = 1120;
const h1 = 305;
const m1 = { top: 26, right: 34, bottom: 40, left: 66 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const xYr = scaleBand({ domain: att.map(r => r.year), range: [0, pw1], padding: 0.14 });
const yTop = scaleLinear({ domain: [25, 52], range: [ph1, 0] });

// Bottom side-by-side charts: 1-2% (left) & 9-10% (right) by popularity tier (full-site votes)
const w2 = 540;
const h2 = 270;
const m2 = { top: 22, right: 16, bottom: 42, left: 56 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const xTier = scaleBand({ domain: tiers.map(t => t.label), range: [0, pw2], padding: 0.24 });
const y12 = scaleLinear({ domain: [0, 7.2], range: [ph2, 0] });
const y910 = scaleLinear({ domain: [0, 24], range: [ph2, 0] });

const p2013 = att.find(r => r.year === 2013)!;
const p2022 = att.find(r => r.year === 2022)!;
const p2024 = att.find(r => r.year === 2024)!;

export function AttentionAndTiers() {
  const c = s2.classes;
  const subW = xTier.bandwidth() / 3 - 3;

  return (
    <AnalysisPage
      eyebrow="追番分布"
      title="追番短评向热门集中，冷门新番的极低分占比涨得最多"
      description="按带分短评数找出每年最受关注的日本 TV，再按全站累计票数分档，比较各档里 1〜2 分票的比例。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>短评最多的前 10% 日本 TV，占同期带分短评多少？</h3>
            </div>
            <Chart
              width={w1}
              height={h1}
              className={c.chart}
              role="img"
              aria-label="2010至2025年日本普通TV前10%头部作品占当年实时评论比例折线图，从2013年的30.2%升至2022年的47.2%和2024年的45.1%"
            >
              <Group left={m1.left} top={m1.top}>
                <GridRows scale={yTop} tickValues={[30, 40, 50]} width={pw1} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yTop} tickValues={[30, 40, 50]} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={xYr} tickValues={[2010, 2013, 2016, 2019, 2022, 2025]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                <LinePath data={att} x={r => (xYr(r.year) ?? 0) + xYr.bandwidth() / 2} y={r => yTop(r.top10Pct)} stroke={accentColor} strokeWidth={3.8} />
                {att.map((r) => {
                  const cx = (xYr(r.year) ?? 0) + xYr.bandwidth() / 2;
                  return <Circle key={r.year} cx={cx} cy={yTop(r.top10Pct)} r={4} fill={accentColor} />;
                })}

                {[p2013, p2022, p2024].map((r) => {
                  const cx = (xYr(r.year) ?? 0) + xYr.bandwidth() / 2;
                  const cy = yTop(r.top10Pct);
                  const is2013 = r.year === 2013;
                  const is2024 = r.year === 2024;
                  return (
                    <text
                      key={r.year}
                      x={is2024 ? cx - 6 : cx}
                      y={is2013 ? cy + 25 : is2024 ? cy + 28 : cy - 13}
                      textAnchor={is2024 ? 'end' : 'middle'}
                      className={`${c.svgValue} ${c.svgHalo}`}
                      style={{ fill: accentColor, fontSize: 18 }}
                    >
                      {r.top10Pct.toFixed(1)}%
                    </text>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minHeight: 0 }}>
            <div className={c.panelHeader} style={{ marginBottom: 2 }}>
              <h3 style={{ fontSize: 25, margin: 0 }}>按作品热度分档：1〜2 分与 9〜10 分占比（全站投票）</h3>
              <div className={c.legend}>
                {periodLabels.map((lbl, i) => (
                  <span key={lbl}>
                    <Chart width={14} height={14} aria-hidden="true">
                      <Bar x={1} y={1} width={12} height={12} fill={periodColors[i]} fillOpacity={i === 1 ? 0.6 : 0.9} rx={2} />
                    </Chart>
                    {lbl}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 28, flex: 1, minHeight: 0 }}>
              <figure className={c.panel}>
                <Chart width={w2} height={h2} className={c.chart} role="img" aria-label="不同热度档位日本TV的1至2分票占比变化，冷门档从1.88%飙升至5.97%">
                  <Group left={m2.left} top={m2.top}>
                    <text x={0} y={-6} className={c.svgMuted} style={{ fill: warmColor, fontWeight: 600, fontSize: 18 }}>1〜2 分占比</text>
                    <GridRows scale={y12} tickValues={[0, 3, 6]} width={pw2} stroke="currentColor" strokeOpacity={0.1} />
                    <AxisLeft scale={y12} tickValues={[0, 3, 6]} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                    <AxisBottom top={ph2} scale={xTier} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />
                    {tiers.map((t) => {
                      const gx = xTier(t.label) ?? 0;
                      return (
                        <Group key={t.tier}>
                          {t.periods.map((p, pi) => {
                            const bx = gx + pi * (subW + 4);
                            const by = y12(p.full12);
                            return (
                              <Group key={p.period}>
                                <Bar x={bx} y={by} width={subW} height={ph2 - by} fill={periodColors[pi]} fillOpacity={pi === 1 ? 0.55 : 0.9} rx={2} />
                                {(pi === 0 || pi === 2) && (
                                  <text x={bx + subW / 2} y={by - 7} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 16, fill: pi === 2 ? warmColor : undefined, fontWeight: pi === 2 ? 600 : 400 }}>
                                    {p.full12.toFixed(1)}%
                                  </text>
                                )}
                              </Group>
                            );
                          })}
                        </Group>
                      );
                    })}
                  </Group>
                </Chart>
              </figure>

              <figure className={c.panel}>
                <Chart width={w2} height={h2} className={c.chart} role="img" aria-label="不同热度档位日本TV的9至10分票占比变化，5000票以上热门档仍保住14.9%">
                  <Group left={m2.left} top={m2.top}>
                    <text x={0} y={-6} className={c.svgMuted} style={{ fill: blueColor, fontWeight: 600, fontSize: 18 }}>9〜10 分占比</text>
                    <GridRows scale={y910} tickValues={[0, 10, 20]} width={pw2} stroke="currentColor" strokeOpacity={0.1} />
                    <AxisLeft scale={y910} tickValues={[0, 10, 20]} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                    <AxisBottom top={ph2} scale={xTier} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />
                    {tiers.map((t) => {
                      const gx = xTier(t.label) ?? 0;
                      return (
                        <Group key={t.tier}>
                          {t.periods.map((p, pi) => {
                            const bx = gx + pi * (subW + 4);
                            const by = y910(p.full910);
                            return (
                              <Group key={p.period}>
                                <Bar x={bx} y={by} width={subW} height={ph2 - by} fill={periodColors[pi]} fillOpacity={pi === 1 ? 0.55 : 0.9} rx={2} />
                                {(pi === 0 || pi === 2) && (
                                  <text x={bx + subW / 2} y={by - 7} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 16, fill: pi === 2 ? warmColor : undefined, fontWeight: pi === 2 ? 600 : 400 }}>
                                    {p.full910.toFixed(1)}%
                                  </text>
                                )}
                              </Group>
                            );
                          })}
                        </Group>
                      );
                    })}
                  </Group>
                </Chart>
              </figure>
            </div>
          </div>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>接近一半的追番短评集中在头部</strong>
            <p>
              以作品首播次年末为截止点，每年短评最多的前 10% 日本 TV，所得短评占比从 2013 年的 30.2% 升到 2022〜2024 年的 <span className={c.highlight}>44.6%〜47.2%</span>。
            </p>
          </div>
          <div>
            <strong>冷门档的 1〜2 分票占比从 1.88% 升至 5.97%</strong>
            <p>
              对比 2010〜2014 与 2020〜2025 年首播的作品，不到 1,000 票的冷门档，全站极低分票占比涨了约 4 个百分点。同期 5,000 票及以上的热门档从 0.42% 升至 1.14%。
            </p>
          </div>
          <p className={c.transition}>我们已经看到哪些作品更常收到极低分。观众给出这些分数时，具体在批评什么？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
