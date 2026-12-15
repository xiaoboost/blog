import { AxisBottom, AxisLeft, Chart, Circle, GridColumns, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';

const tiers = data.popularityTiers;
const wp = data.weightedPeriods;

// Top chart: Dumbbell chart comparing 2010-14 vs 2020-24 across vote tiers
const w1 = 1120;
const h1 = 330;
const m1 = { top: 14, right: 90, bottom: 42, left: 195 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const xScore = scaleLinear({ domain: [5.4, 7.5], range: [0, pw1] });
const rowH = ph1 / tiers.length;

// Bottom chart: Weighted vs Unweighted mean across periods
const w2 = 1120;
const h2 = 290;
const m2 = { top: 26, right: 44, bottom: 42, left: 68 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const xPeriod = scaleBand({ domain: wp.map(r => r.period), range: [0, pw2], padding: 0.1 });
const yW = scaleLinear({ domain: [5.5, 8.0], range: [ph2, 0] });

export function PopularityTiers() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="热度分层"
      title="只是冷门番在跌，还是连热门大作也在跌？"
      description="按投票数分五档，再对比“按票加权”与“按部等权”均分，全部热度层级都在下滑。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>各热度档位均分对比</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={14} height={14} aria-hidden="true"><Circle cx={7} cy={7} r={5.5} fill={blueColor} /></Chart>
                  2010〜2014
                </span>
                <span>
                  <Chart width={14} height={14} aria-hidden="true"><Circle cx={7} cy={7} r={5.5} fill={warmColor} /></Chart>
                  2020〜2024
                </span>
              </div>
            </div>
            <Chart width={w1} height={h1} className={c.chart}
              role="img" aria-label="五个热度档位在2010至2014与2020至2024年的均分对比哑铃图，1000至2999票组降幅最大为0.64分">
              <Group left={m1.left} top={m1.top}>
                <GridColumns scale={xScore} tickValues={[5.5, 6, 6.5, 7, 7.5]} height={ph1} stroke="currentColor" strokeOpacity={0.1} />
                <AxisBottom top={ph1} scale={xScore} tickValues={[5.5, 6, 6.5, 7, 7.5]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 20, dy: 4 }} />
                {tiers.map((t, i) => {
                  const cy = i * rowH + rowH / 2;
                  const x1 = xScore(t.mean10);
                  const x2 = xScore(t.mean20);
                  const drop = t.mean20 - t.mean10;
                  const isMax = t.label === '1,000〜2,999 票';
                  return (
                    <Group key={t.label}>
                      <text x={-16} y={cy} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontWeight: isMax ? 600 : 400 }}>
                        {t.label}
                      </text>
                      <Line from={{ x: x2, y: cy }} to={{ x: x1, y: cy }} stroke={blueColor} strokeWidth={isMax ? 4.5 : 2.8} strokeOpacity={isMax ? 0.92 : 0.4} />
                      <Circle cx={x1} cy={cy} r={6.5} fill={blueColor} />
                      <Circle cx={x2} cy={cy} r={6.5} fill={warmColor} />
                      <text x={x2 - 12} y={cy} dy="0.33em" textAnchor="end" className={c.svgMuted} style={{ fill: warmColor, fontWeight: 600 }}>
                        {t.mean20.toFixed(2)}
                      </text>
                      <text x={x1 + 12} y={cy} dy="0.33em" textAnchor="start" className={c.svgMuted}>
                        {t.mean10.toFixed(2)}（{drop.toFixed(2)}）
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>全站加权均分走势</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={30} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 30, y: 7 }} stroke={accentColor} strokeWidth={3.5} />
                    <Circle cx={15} cy={7} r={3.5} fill={accentColor} />
                  </Chart>
                  按票数加权
                </span>
                <span>
                  <Chart width={30} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 30, y: 7 }} stroke={warmColor} strokeWidth={3.5} />
                    <Circle cx={15} cy={7} r={3.5} fill={warmColor} />
                  </Chart>
                  按作品等权
                </span>
              </div>
            </div>
            <Chart width={w2} height={h2} className={c.chart}
              role="img" aria-label="按票数加权均分与作品等权均分对比，票数加权从2010至2014年的7.20降至2020至2024年的6.78">
              <Group left={m2.left} top={m2.top}>
                <GridRows scale={yW} tickValues={[5.5, 6, 6.5, 7, 7.5, 8]} width={pw2} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yW} tickValues={[5.5, 6, 6.5, 7, 7.5, 8]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph2} scale={xPeriod} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                <LinePath data={wp} x={r => (xPeriod(r.period) ?? 0) + xPeriod.bandwidth() / 2} y={r => yW(r.weighted)} stroke={accentColor} strokeWidth={3.5} />
                <LinePath data={wp} x={r => (xPeriod(r.period) ?? 0) + xPeriod.bandwidth() / 2} y={r => yW(r.unweighted)} stroke={warmColor} strokeWidth={3.5} />
                {wp.map((r) => {
                  const cx = (xPeriod(r.period) ?? 0) + xPeriod.bandwidth() / 2;
                  return (
                    <Group key={r.period}>
                      <Circle cx={cx} cy={yW(r.weighted)} r={4.5} fill={accentColor} />
                      <text x={cx} y={yW(r.weighted) - 11} textAnchor="middle" className={`${c.svgMuted} ${c.svgHalo}`} style={{ fill: accentColor, fontWeight: 600 }}>
                        {r.weighted.toFixed(2)}
                      </text>
                      <Circle cx={cx} cy={yW(r.unweighted)} r={4.5} fill={warmColor} />
                      <text x={cx} y={yW(r.unweighted) + 22} textAnchor="middle" className={`${c.svgMuted} ${c.svgHalo}`} style={{ fill: warmColor }}>
                        {r.unweighted.toFixed(2)}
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
            <strong>千人级中坚热门番降幅最大</strong>
            <p>1,000〜2,999 票档均分从 6.76 跌至 6.12（−0.64 分），低于 6 分占比从 8.3% 飙升至 40.6%，跌幅超过 50〜199 票冷门档（−0.40 分）；3,000+ 票顶流档也降了 0.43 分。</p>
          </div>
          <div>
            <strong>按票数加权同样下降</strong>
            <p>即使把用户投出的每一票等权计算（消除尾部作品稀释），均分依然从 2010〜2014 年的 7.20 降至 2020〜2024 年的 6.78（−0.42 分），2025〜2026 年进一步落至 6.62。</p>
          </div>
          <p className={c.transition}>连热门番的均分也降了。再看日本普通 TV 动画，多出来的低分番里，漫改、小说改和原创各占多少？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
