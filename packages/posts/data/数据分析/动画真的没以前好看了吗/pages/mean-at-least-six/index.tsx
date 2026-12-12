import { Area, AxisBottom, AxisLeft, Chart, Circle, curveMonotoneX, GridRows, Group, Line, LinePath, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { last, lineColors, tickStyle, yearTicks } from '../../components/annual-trends/lines';
import annual from '../annual-data.json';
import styles from './style.jss';

const atLeastSixColor = lineColors[0];
const allColor = lineColors[1];
const totalAtLeastSix = annual.reduce((sum, row) => sum + row.atLeast6, 0);

const width = 1150;
const height = 620;
const margin = { top: 36, right: 44, bottom: 50, left: 68 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;

const x = scaleLinear({ domain: [annual[0].year, last.year], range: [0, plotWidth] });
const ticks = [5.5, 6, 6.5, 7, 7.5];
const y = scaleLinear({ domain: [ticks[0], ticks[ticks.length - 1]], range: [plotHeight, 0] });

const year2008 = annual.find(row => row.year === 2008)!;
const year2025 = annual.find(row => row.year === 2025)!;
const gap2008 = year2008.meanAtLeast6 - year2008.mean50;
const gap2025 = year2025.meanAtLeast6 - year2025.mean50;

export function MeanAtLeastSix() {
  const c = styles.classes;
  const rowX = (row: (typeof annual)[number]) => x(row.year);

  return (
    <AnalysisPage
      eyebrow="低分影响"
      title="去掉 6 分以下的动画，年度均分怎么变？"
      description={`把低于 6 分的动画剔除，只看剩下的 ${totalAtLeastSix.toLocaleString('zh-CN')} 部作品，年度均分的走势完全不同。`}
    >
      <div className={c.body}>
        <figure className={c.figure}>
          <div className={c.figureHeader}>
            <h3>年度平均分对比（满分 10 分）</h3>
            <div className={c.legend}>
              <span>
                <Chart width={36} height={14} aria-hidden="true">
                  <Line from={{ x: 0, y: 7 }} to={{ x: 36, y: 7 }} stroke={atLeastSixColor} strokeWidth={4} />
                  <Circle cx={18} cy={7} r={3.5} fill={atLeastSixColor} />
                </Chart>
                仅 6 分及以上
              </span>
              <span>
                <Chart width={36} height={14} aria-hidden="true">
                  <Line from={{ x: 0, y: 7 }} to={{ x: 36, y: 7 }} stroke={allColor} strokeWidth={4} />
                  <Circle cx={18} cy={7} r={3.5} fill={allColor} />
                </Chart>
                全部入选作品
              </span>
              <span>
                <Chart width={16} height={14} aria-hidden="true">
                  <Circle cx={8} cy={7} r={4.5} stroke={atLeastSixColor} className={c.provisional} />
                </Chart>
                {last.year} 年（未完整）
              </span>
            </div>
          </div>

          <Chart
            width={width}
            height={height}
            className={c.chart}
            role="img"
            aria-label={`仅 6 分及以上与全部入选作品的年度平均分对比。2000 至 2025 年间，6 分及以上组稳定在 6.71 至 6.93 分；两条线的差值从 2008 年的 ${gap2008.toFixed(2)} 分扩大到 2025 年的 ${gap2025.toFixed(2)} 分。`}
          >
            <Group left={margin.left} top={margin.top}>
              <GridRows scale={y} tickValues={ticks} width={plotWidth} stroke="currentColor" strokeOpacity={0.11} />
              <AxisLeft scale={y} tickValues={ticks} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, dx: -10, dy: '0.33em' }} />
              <AxisBottom top={plotHeight + 6} scale={x} tickValues={yearTicks} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, dy: 4 }} />

              {/* 两条线之间的差值阴影，直观展示 6 分以下对整体均分的下拉幅度 */}
              <Area
                data={annual}
                x={rowX}
                y0={row => y(row.mean50)}
                y1={row => y(row.meanAtLeast6)}
                curve={curveMonotoneX}
                fill={allColor}
                fillOpacity={0.14}
              />

              <LinePath data={annual} x={rowX} y={row => y(row.meanAtLeast6)} curve={curveMonotoneX} stroke={atLeastSixColor} strokeWidth={4} />
              <LinePath data={annual} x={rowX} y={row => y(row.mean50)} curve={curveMonotoneX} stroke={allColor} strokeWidth={4} />

              {annual.map((row) => {
                const provisional = row.year === last.year;
                const r = provisional ? 5 : 3.5;
                return (
                  <Group key={row.year}>
                    <Circle cx={rowX(row)} cy={y(row.meanAtLeast6)} r={r}
                      fill={atLeastSixColor} stroke={provisional ? atLeastSixColor : undefined} className={provisional ? c.provisional : undefined} />
                    <Circle cx={rowX(row)} cy={y(row.mean50)} r={r}
                      fill={allColor} stroke={provisional ? allColor : undefined} className={provisional ? c.provisional : undefined} />
                  </Group>
                );
              })}

              {/* 2000〜2025 年 6 分及以上窄幅横盘标注 */}
              <Line from={{ x: x(2000), y: y(7.05) }} to={{ x: x(2025), y: y(7.05) }} stroke={atLeastSixColor} strokeWidth={1.5} strokeDasharray="5 5" strokeOpacity={0.6} />
              <text x={(x(2000) + x(2025)) / 2} y={y(7.11)} textAnchor="middle" className={c.bandLabel} style={{ fill: atLeastSixColor }}>
                2000〜2025 年稳定在 6.71〜6.93 分
              </text>

              {/* 2008 年差值标注 */}
              <Group>
                <Line from={{ x: x(2008), y: y(year2008.meanAtLeast6) }} to={{ x: x(2008), y: y(year2008.mean50) }} stroke={allColor} strokeWidth={2.5} />
                <Line from={{ x: x(2008), y: y(year2008.mean50) }} to={{ x: x(2008), y: y(year2008.mean50) + 64 }} stroke={allColor} strokeWidth={1.8} strokeOpacity={0.75} />
                <Circle cx={x(2008)} cy={y(year2008.meanAtLeast6)} r={5.5} fill={atLeastSixColor} className={c.point} />
                <Circle cx={x(2008)} cy={y(year2008.mean50)} r={5.5} fill={allColor} className={c.point} />
                <text x={x(2008)} y={y(year2008.mean50) + 86} textAnchor="middle" className={c.annotation} style={{ fill: allColor }}>
                  2008 年 · 差 {gap2008.toFixed(2)} 分
                </text>
              </Group>

              {/* 2025 年最大剪刀差标注 */}
              <Group>
                <Line from={{ x: x(2025), y: y(year2025.meanAtLeast6) }} to={{ x: x(2025), y: y(year2025.mean50) }} stroke={allColor} strokeWidth={2.5} strokeDasharray="5 4" />
                <Circle cx={x(2025)} cy={y(year2025.meanAtLeast6)} r={6} fill={atLeastSixColor} className={c.point} />
                <Circle cx={x(2025)} cy={y(year2025.mean50)} r={6} fill={allColor} className={c.point} />
                <text x={x(2025) - 18} y={(y(year2025.meanAtLeast6) + y(year2025.mean50)) / 2 - 42} textAnchor="end" className={c.annotation} style={{ fill: allColor }}>
                  2025 年 · 差 {gap2025.toFixed(2)} 分
                </text>
              </Group>

              {annual.map((row) => (
                <rect key={row.year} x={x(row.year - 0.5)} width={x(row.year + 1) - rowX(row)} height={plotHeight} fill="transparent">
                  <title>{`${row.year} 年：仅 6 分及以上 ${row.meanAtLeast6.toFixed(2)} 分，全部入选 ${row.mean50.toFixed(2)} 分，相差 ${(row.meanAtLeast6 - row.mean50).toFixed(2)} 分`}</title>
                </rect>
              ))}
            </Group>
          </Chart>
        </figure>

        <aside className={c.insights}>
          <div>
            <strong>6 分以上几乎横盘</strong>
            <p>2000〜2025 年的 26 年里，6 分及以上动画的年度均分始终停在 6.71〜6.93 分（极差 0.21 分）；2010〜2014 年至 2020〜2024 年仅降了 0.09 分，远小于整体的 0.49 分。</p>
          </div>
          <div>
            <strong>两条线的剪刀差撑破 1 分</strong>
            <p>低分作品对整体均分的下拉幅度，从 2008 年的 0.18 分一路扩大到 2025 年的 1.01 分（6.78 对 5.76）。整体均分跌破 6 分，主要是由 6 分以下群体膨胀拽下来的。</p>
          </div>
          <p className={c.transition}>既然 6 分以下才是拉低均分的主力，这些激增的低分动画到底来自哪里？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
