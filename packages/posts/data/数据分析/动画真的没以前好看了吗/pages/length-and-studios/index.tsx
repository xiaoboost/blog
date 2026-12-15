import { AxisBottom, Bar, Chart, Circle, GridColumns, Group, Line, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, mutedColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';

const lengths = data.lengthTrend;
const studios = data.studiosComparison.slice(0, 10);

// Top: 100% horizontal stacked bars for episode length share
const w1 = 1120;
const h1 = 255;
const m1 = { top: 10, right: 20, bottom: 10, left: 145 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const xPct = scaleLinear({ domain: [0, 100], range: [0, pw1] });
const lenRowH = ph1 / lengths.length;
const lenBarH = Math.round(lenRowH * 0.62);

// Bottom: Dumbbell chart for 10 major studios (2010-14 vs 2020-24)
const w2 = 1120;
const h2 = 365;
const m2 = { top: 8, right: 105, bottom: 40, left: 175 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const xSt = scaleLinear({ domain: [5.7, 7.3], range: [0, pw2] });
const stRowH = ph2 / studios.length;

export function LengthAndStudios() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="篇幅与制作方"
      title="季番占比升至八成，主流制作公司普遍下行"
      description="日本普通 TV 动画里，季番、半年番和长篇各占多少？这十年间，10 家主流制作公司的作品均分又变了多少？"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: '0 0 auto' }}>
            <div className={c.panelHeader}>
              <h3>篇幅占比（括号内为均分）</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={warmColor} fillOpacity={0.85} /></Chart>
                  季番（8〜15 集）
                </span>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={accentColor} fillOpacity={0.85} /></Chart>
                  半年番（20〜30 集）
                </span>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={blueColor} fillOpacity={0.75} /></Chart>
                  长篇（&gt;30 集）
                </span>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={mutedColor} fillOpacity={0.35} /></Chart>
                  其他
                </span>
              </div>
            </div>
            <Chart width={w1} height={h1} className={c.chart} style={{ flex: 'none', height: 'auto' }}
              role="img" aria-label="日本TV篇幅结构堆叠条形图，季番占比从2000至2004年的34.9%升至2020至2024年的81.8%，半年番从32.6%降至10.2%">
              <Group left={m1.left} top={m1.top}>
                {lengths.map((r, i) => {
                  const yPos = i * lenRowH + (lenRowH - lenBarH) / 2;
                  const x1 = xPct(r.cour1Share);
                  const x2 = xPct(r.cour1Share + r.cour2Share);
                  const x3 = xPct(r.cour1Share + r.cour2Share + r.longShare);
                  return (
                    <Group key={r.period}>
                      <text x={-12} y={yPos + lenBarH / 2} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 19 }}>
                        {r.period}
                      </text>
                      <Bar x={0} y={yPos} width={x1} height={lenBarH} fill={warmColor} fillOpacity={0.82} />
                      <Bar x={x1} y={yPos} width={x2 - x1} height={lenBarH} fill={accentColor} fillOpacity={0.85} />
                      <Bar x={x2} y={yPos} width={x3 - x2} height={lenBarH} fill={blueColor} fillOpacity={0.72} />
                      <Bar x={x3} y={yPos} width={pw1 - x3} height={lenBarH} fill={mutedColor} fillOpacity={0.32} />
                      <text x={x1 / 2} y={yPos + lenBarH / 2} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 17, fontWeight: 600 }}>
                        {`${r.cour1Share.toFixed(1)}%（${r.cour1Mean.toFixed(2)}）`}
                      </text>
                      {r.cour2Share >= 10 && (
                        <text x={(x1 + x2) / 2} y={yPos + lenBarH / 2} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 16, fontWeight: 600 }}>
                          {r.cour2Share >= 17 ? `${r.cour2Share.toFixed(1)}%（${r.cour2Mean.toFixed(2)}）` : `${r.cour2Share.toFixed(0)}%`}
                        </text>
                      )}
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>主流制作公司均分（括号内为产量）</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={14} height={14} aria-hidden="true"><Circle cx={7} cy={7} r={5} fill={blueColor} /></Chart>
                  2010〜2014
                </span>
                <span>
                  <Chart width={14} height={14} aria-hidden="true"><Circle cx={7} cy={7} r={5} fill={warmColor} /></Chart>
                  2020〜2024
                </span>
              </div>
            </div>
            <Chart width={w2} height={h2} className={c.chart}
              role="img" aria-label="10家主流动画制作公司在2010至2014与2020至2024年的均分对比，全部10家公司均分均有下降">
              <Group left={m2.left} top={m2.top}>
                <GridColumns scale={xSt} tickValues={[5.8, 6.2, 6.6, 7.0]} height={ph2} stroke="currentColor" strokeOpacity={0.1} />
                <AxisBottom top={ph2} scale={xSt} tickValues={[5.8, 6.2, 6.6, 7.0]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                {studios.map((st, i) => {
                  const cy = i * stRowH + stRowH / 2;
                  const x1 = xSt(st.mean10!);
                  const x2 = xSt(st.mean20!);
                  return (
                    <Group key={st.name}>
                      <text x={-12} y={cy} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 19 }}>
                        {st.name}
                      </text>
                      <Line from={{ x: x2, y: cy }} to={{ x: x1, y: cy }} stroke={warmColor} strokeWidth={2.5} strokeOpacity={0.55} />
                      <Circle cx={x1} cy={cy} r={5.5} fill={blueColor} />
                      <Circle cx={x2} cy={cy} r={5.5} fill={warmColor} />
                      <text x={x2 - 10} y={cy} dy="0.33em" textAnchor="end" className={c.svgMuted} style={{ fontSize: 17, fill: warmColor, fontWeight: 600 }}>
                        {st.mean20!.toFixed(2)}
                      </text>
                      <text x={x1 + 10} y={cy} dy="0.33em" textAnchor="start" className={c.svgMuted} style={{ fontSize: 17 }}>
                        {`${st.mean10!.toFixed(2)}（${st.count10}→${st.count20}部）`}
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
            <strong>季番挤压半年番，均分差在 0.3 分上下</strong>
            <p>日本 TV 季番占比从 2005〜2009 年的 47.5% 升至 2020〜2024 年的 81.8%，半年番从 34.1% 缩至 10.2%。图中每一个时期里，半年番均分都高于季番，分差在 0.25〜0.41 分之间。</p>
          </div>
          <div>
            <strong>跨公司普跌，并非“多开必崩”</strong>
            <p>A-1、SUNRISE、Production I.G、MADHOUSE 都是减产但均分同跌；J.C.STAFF 产量持平仍降 0.75 分；MAPPA 扩产至 24 部仍维持 6.79 分。下行是全盘现象，而非单一公司扩产所致。</p>
          </div>
          <p className={c.transition}>那拿到 8 分以上的动画呢？这些年，有多少是新作，又有多少是老系列的续作？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
