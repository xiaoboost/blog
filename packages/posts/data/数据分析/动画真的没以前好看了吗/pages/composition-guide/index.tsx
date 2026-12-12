import { AxisBottom, AxisLeft, Bar, Chart, GridRows, Group, Line, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle, yearTicks } from '../../components/annual-trends/lines';
import annual from '../annual-data.json';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import styles from './style.jss';

function sumRange(start: number, end: number) {
  return annual.filter(r => r.year >= start && r.year <= end).reduce((sum, r) => sum + r.rated50, 0);
}

const total10 = sumRange(2010, 2014);
const total20 = sumRange(2020, 2024);

const width = 1720;
const height = 530;
const margin = { top: 72, right: 24, bottom: 48, left: 68 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;

const years = annual.map(r => r.year);
const xBand = scaleBand({ domain: years, range: [0, plotWidth], padding: 0.24 });
const y = scaleLinear({ domain: [0, 500], range: [plotHeight, 0] });

function spanCenter(start: number, end: number) {
  const x1 = xBand(start) ?? 0;
  const x2 = (xBand(end) ?? 0) + xBand.bandwidth();
  return { x1, x2, mid: (x1 + x2) / 2 };
}

const span10 = spanCenter(2010, 2014);
const span20 = spanCenter(2020, 2024);
const span25 = spanCenter(2025, 2026);
const x2008 = (xBand(2008) ?? 0) + xBand.bandwidth() / 2;

export function CompositionGuide() {
  const c = styles.classes;
  const bw = xBand.bandwidth();

  return (
    <AnalysisPage
      eyebrow="对比基准"
      title="先定对比区间：2010〜2014 与 2020〜2024"
      description="接下来的净增量对比统一取这两个五年窗口；长期趋势图仍保留全时期数据。"
    >
      <div className={c.body}>
        <div className={c.chartWrap}>
          <Chart
            width={width}
            height={height}
            className={c.chart}
            role="img"
            aria-label={`1980至2026年每年入选动画部数柱状图，标出2008年Bangumi建站，高亮2010至2014年基准期（${total10}部）与2020至2024年对照期（${total20}部）`}
          >
            <Group left={margin.left} top={margin.top}>
              <GridRows scale={y} tickValues={[0, 250, 500]} width={plotWidth} stroke="currentColor" strokeOpacity={0.1} />
              <AxisLeft scale={y} tickValues={[0, 250, 500]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 20, dx: -10, dy: '0.33em' }} />
              <AxisBottom top={plotHeight + 4} scale={xBand} tickValues={yearTicks} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 20, dy: 4 }} />

              {/* 高亮两个五年对比窗口的背景浅带 */}
              <Bar x={span10.x1 - 4} y={-8} width={span10.x2 - span10.x1 + 8} height={plotHeight + 8} fill={blueColor} fillOpacity={0.09} rx={4} />
              <Bar x={span20.x1 - 4} y={-8} width={span20.x2 - span20.x1 + 8} height={plotHeight + 8} fill={warmColor} fillOpacity={0.09} rx={4} />

              {/* 2008 年建站参考线 */}
              <Line from={{ x: x2008, y: -20 }} to={{ x: x2008, y: plotHeight }} stroke={accentColor} strokeWidth={2} strokeDasharray="5 5" />
              <text x={x2008 - 10} y={-28} textAnchor="end" fill={accentColor} style={{ fontSize: 20, fontWeight: 600 }}>
                2008 年 · Bangumi 建站
              </text>

              {/* 每年入选部数柱子 */}
              {annual.map((r) => {
                const bx = xBand(r.year) ?? 0;
                const isBase = r.year >= 2010 && r.year <= 2014;
                const isTarget = r.year >= 2020 && r.year <= 2024;
                const fill = isBase ? blueColor : isTarget ? warmColor : 'currentColor';
                const opacity = isBase || isTarget ? 0.9 : 0.16;
                return (
                  <Bar key={r.year} x={bx} y={y(r.rated50)} width={bw} height={plotHeight - y(r.rated50)} fill={fill} fillOpacity={opacity} rx={2} />
                );
              })}

              {/* 两个五年窗口顶部标注 */}
              <text x={span10.mid} y={-38} textAnchor="middle" fill={blueColor} style={{ fontSize: 21, fontWeight: 600 }}>
                基准期 · 2010〜2014
              </text>
              <text x={span10.mid} y={-15} textAnchor="middle" fill={blueColor} style={{ fontSize: 18, opacity: 0.85 }}>
                共 {total10.toLocaleString('zh-CN')} 部
              </text>

              <text x={span20.mid} y={-38} textAnchor="middle" fill={warmColor} style={{ fontSize: 21, fontWeight: 600 }}>
                对照期 · 2020〜2024
              </text>
              <text x={span20.mid} y={-15} textAnchor="middle" fill={warmColor} style={{ fontSize: 18, opacity: 0.85 }}>
                共 {total20.toLocaleString('zh-CN')} 部
              </text>

              <text x={span25.mid} y={-15} textAnchor="middle" fill="currentColor" style={{ fontSize: 17, opacity: 0.55 }}>
                未满五年
              </text>
            </Group>
          </Chart>
        </div>

        <div className={c.reasons}>
          <div className={c.reason}>
            <h3>实时追番的共同机制</h3>
            <p>Bangumi 上线于 <strong>2008 年</strong>。此前老番多为事后补标，时间筛选更重；2010 年起才进入稳定的当季实时追番阶段，两段属于同一套评分机制。</p>
          </div>

          <div className={c.reason}>
            <h3>同为完整五年，体量接近</h3>
            <p><span className={c.blue}>基准期 1,984 部</span>、<span className={c.warm}>对照期 2,200 部</span>，总盘子相近，计算净增量不会被全站扩容放大；2025〜2026 年尚未满五年，不纳入两期差值。</p>
          </div>
        </div>
      </div>
    </AnalysisPage>
  );
}
