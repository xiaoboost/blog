import { AxisBottom, AxisLeft, Chart, Circle, GridRows, Group, Line, LinePath, scaleLinear, scalePoint } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section3-data.json';

const allCurves = data.watchCountStrictness.allCurves;
const newCurves = data.watchCountStrictness.newCurves;
const xDomain = allCurves[0].points.map(p => p.label);

const eraColors: Record<string, string> = {
  '08-14': blueColor,
  '15-19': accentColor,
  '20-26': warmColor,
};

const w = 1120;
const h = 308;
const m = { top: 22, right: 48, bottom: 40, left: 72 };
const pw = w - m.left - m.right;
const ph = h - m.top - m.bottom;
const xScale = scalePoint({ domain: xDomain, range: [0, pw], padding: 0.2 });
const yAll = scaleLinear({ domain: [-0.45, 0.38], range: [ph, 0] });
const yNew = scaleLinear({ domain: [-0.50, 0.20], range: [ph, 0] });

function fmtOff(v: number) {
  if (Math.abs(v) < 0.0005) return '0.00';
  return v > 0 ? `+${v.toFixed(2)}` : `−${Math.abs(v).toFixed(2)}`;
}

export function WatchCountStrictness() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="阅片量与打分"
      title="看过动画较多的用户，给分通常较低"
      description="按采集时账号累计标记「看过」的动画部数分组。每个人的评分先减去所评作品的全站均分，再比较各组平均相差多少分。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>全部作品（留评 ≥10 条，33,552 人）</h3>
              <div className={c.legend}>
                {allCurves.map(crv => (
                  <span key={crv.era}>
                    <Chart width={26} height={14} aria-hidden="true">
                      <Line from={{ x: 0, y: 7 }} to={{ x: 26, y: 7 }} stroke={eraColors[crv.era]} strokeWidth={3.5} />
                      <Circle cx={13} cy={7} r={3.5} fill={eraColors[crv.era]} />
                    </Chart>
                    {crv.label}
                  </span>
                ))}
              </div>
            </div>
            <Chart
              width={w}
              height={h}
              className={c.chart}
              role="img"
              aria-label="三代用户按真实看过部数分六档的相对评分偏移折线图，全部三代均严格单调下降，看得越多越严"
            >
              <Group left={m.left} top={m.top}>
                <GridRows scale={yAll} tickValues={[-0.4, -0.2, 0, 0.2]} width={pw} stroke="currentColor" strokeOpacity={0.1} />
                <Line from={{ x: 0, y: yAll(0) }} to={{ x: pw, y: yAll(0) }} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="5 5" />
                <AxisLeft scale={yAll} tickValues={[-0.4, -0.2, 0, 0.2]} tickFormat={v => fmtOff(Number(v))} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph} scale={xScale} tickFormat={v => `${v} 部`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />

                {allCurves.map((crv) => {
                  const col = eraColors[crv.era];
                  const last = crv.points[crv.points.length - 1];
                  const lx = xScale(last.label) ?? 0;
                  return (
                    <Group key={crv.era}>
                      <LinePath data={crv.points} x={p => xScale(p.label) ?? 0} y={p => yAll(p.offset)} stroke={col} strokeWidth={3.5} />
                      {crv.points.map(p => (
                        <Circle key={p.watch} cx={xScale(p.label) ?? 0} cy={yAll(p.offset)} r={4.5} fill={col} />
                      ))}
                      <text x={lx + 12} y={yAll(last.offset)} dy="0.33em" className={c.svgValue} style={{ fill: col, fontSize: 19 }}>
                        {fmtOff(last.offset)}
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>仅看 2020〜2025 新番（评过 ≥5 部新番，26,241 人）</h3>
            </div>
            <Chart
              width={w}
              height={h}
              className={c.chart}
              role="img"
              aria-label="仅看2020至2025新番时三代用户按真实看过部数的相对评分偏移，初代老用户各档平稳在负0.02至负0.10，新一代1000部以上达负0.43"
            >
              <Group left={m.left} top={m.top}>
                <GridRows scale={yNew} tickValues={[-0.4, -0.2, 0, 0.2]} width={pw} stroke="currentColor" strokeOpacity={0.1} />
                <Line from={{ x: 0, y: yNew(0) }} to={{ x: pw, y: yNew(0) }} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="5 5" />
                <AxisLeft scale={yNew} tickValues={[-0.4, -0.2, 0, 0.2]} tickFormat={v => fmtOff(Number(v))} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph} scale={xScale} tickFormat={v => `${v} 部`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />

                {newCurves.map((crv) => {
                  const col = eraColors[crv.era];
                  const last = crv.points[crv.points.length - 1];
                  const lx = xScale(last.label) ?? 0;
                  return (
                    <Group key={crv.era}>
                      <LinePath data={crv.points} x={p => xScale(p.label) ?? 0} y={p => yNew(p.offset)} stroke={col} strokeWidth={crv.era === '20-26' ? 4 : 3.2} />
                      {crv.points.map(p => (
                        <Circle key={p.watch} cx={xScale(p.label) ?? 0} cy={yNew(p.offset)} r={4.5} fill={col} />
                      ))}
                      <text x={lx + 12} y={yNew(last.offset)} dy="0.33em" className={c.svgValue} style={{ fill: col, fontSize: 19 }}>
                        {fmtOff(last.offset)}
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
            <strong>三代用户都有相似的组间差异</strong>
            <p>
              看过不到 50 部的人，平均比所评作品的全站均分高 <strong>0.16〜0.30 分</strong>。在三代用户中，累计看过部数越多的组，相对给分都越低。
            </p>
          </div>
          <div>
            <strong>看近年作品，新一代千部组给分偏低</strong>
            <p>
              对 2020〜2025 年首播的作品，早期注册用户各档给分接近作品均分。2020 年起注册且看过至少 1,000 部的用户，平均比所评作品的全站均分低 <span className={c.highlightWarm}>0.43 分</span>。
            </p>
          </div>
          <p className={c.transition}>按账号分组能看到谁给分偏低。换个角度，观众在什么时候打分、遇到看不下去的作品怎么给分，这些习惯有变化吗？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
