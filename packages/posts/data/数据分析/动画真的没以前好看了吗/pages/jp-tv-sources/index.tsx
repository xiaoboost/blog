import { AxisBottom, Bar, Chart, GridColumns, Group, Line, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';

const rows = data.jpSourceDelta;
const top3Delta = rows.slice(0, 3).reduce((s, r) => s + r.lowDelta, 0);

const width = 1140;
const height = 665;
const margin = { top: 18, right: 185, bottom: 46, left: 225 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;

const x = scaleLinear({ domain: [-15, 135], range: [0, plotWidth] });
const zeroX = x(0);
const rowH = plotHeight / rows.length;
const barH = Math.round(rowH * 0.56);

export function JpTvSources() {
  const c = s2.classes;
  return (
    <AnalysisPage
      eyebrow="来源总览"
      title="日本普通 TV 激增的低分动画，主要来自哪些来源？"
      description="对比 2010〜2014 年和 2020〜2024 年，日本普通 TV 动画中低于 6 分的作品多了 351 部。下图列出各类作品分别增减了多少部。"
    >
      <div className={c.body}>
        <figure className={c.panel}>
          <div className={c.panelHeader}>
            <div className={c.legend}>
              <span>
                <Chart width={16} height={14} aria-hidden="true"><Bar x={0} y={1} width={14} height={12} fill={warmColor} /></Chart>
                前三大增量来源
              </span>
              <span>
                <Chart width={16} height={14} aria-hidden="true"><Bar x={0} y={1} width={14} height={12} fill={blueColor} fillOpacity={0.65} /></Chart>
                其他正增量
              </span>
              <span>
                <Chart width={16} height={14} aria-hidden="true"><Bar x={0} y={1} width={14} height={12} fill={accentColor} fillOpacity={0.7} /></Chart>
                净减少
              </span>
            </div>
          </div>

          <Chart width={width} height={height} className={c.chart}
            role="img" aria-label="日本普通TV各细分来源低于6分作品净增量条形图，漫画改加121部、Web轻改加101部、纯动画原创加73部排名前三">
            <Group left={margin.left} top={margin.top}>
              <GridColumns scale={x} tickValues={[0, 30, 60, 90, 120]} height={plotHeight} stroke="currentColor" strokeOpacity={0.1} />
              <Line from={{ x: zeroX, y: 0 }} to={{ x: zeroX, y: plotHeight }} stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.5} />
              <AxisBottom top={plotHeight} scale={x} tickValues={[0, 30, 60, 90, 120]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 20, dy: 4 }} />

              {rows.map((r, i) => {
                const yPos = i * rowH + (rowH - barH) / 2;
                const isTop3 = i < 3;
                const isNeg = r.lowDelta < 0;
                const bx = isNeg ? x(r.lowDelta) : zeroX;
                const bw = Math.max(Math.abs(x(r.lowDelta) - zeroX), r.lowDelta === 0 ? 2 : 0);
                const fill = isNeg ? accentColor : isTop3 ? warmColor : blueColor;
                const fillOpacity = isTop3 ? 0.9 : 0.65;
                const labelX = isNeg ? zeroX + 10 : bx + bw + 10;
                const sign = r.lowDelta > 0 ? '+' : r.lowDelta < 0 ? '−' : '';
                return (
                  <Group key={r.label}>
                    <text x={-14} y={yPos + barH / 2} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontWeight: isTop3 ? 600 : 400 }}>
                      {r.label}
                    </text>
                    <Bar x={bx} y={yPos} width={bw} height={barH} fill={fill} fillOpacity={fillOpacity} rx={3} />
                    <text x={labelX} y={yPos + barH / 2} dy="0.33em" className={c.svgValue}
                      style={{ fill: isTop3 ? warmColor : isNeg ? accentColor : undefined }}>
                      {`${sign}${Math.abs(r.lowDelta)} 部`}
                      <tspan className={c.svgMuted} dx={8}>{`(${r.low10}→${r.low20})`}</tspan>
                    </text>
                  </Group>
                );
              })}
            </Group>
          </Chart>
        </figure>

        <aside className={c.insights}>
          <div>
            <strong>漫改、Web 轻改与纯原创合占 84%</strong>
            <p>三项合计贡献 {top3Delta} 部低分增量：漫画改基数最大（454 部，低分 +121，均分仍守在 6.28）；Web 轻改几乎从零起量（1 → 102 部，均分 5.57）；纯动画原创低分从 16 部增至 89 部（均分 5.60）。</p>
          </div>
          <div>
            <strong>传统轻改与 GAL 改并非增量主力</strong>
            <p>传统轻小说改仅增加 15 部低分作品，GAL 改与乙女游戏改的低分数量甚至随产量萎缩而减少；增长明显的是手游/页游改（+27）与跨媒介企划（+20）。</p>
          </div>
          <p className={c.transition}>“小说改”“游戏改”“原创”内部都在剧烈换血，下面逐一钻进内部看时间趋势。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
