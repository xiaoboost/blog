import { AxisBottom, Chart, Circle, GridColumns, Group, Line, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section4-data.json';

// Exclude 催泪/剧情 (only 2-9 works per era) from main dumbbell so every row has solid work count (>=15)
const rows = data.genreMigration.rows.filter(r => r.n08 >= 15 && r.n20 >= 15);
const base = data.genreMigration.baselines;

const width = 1140;
const height = 620;
const m = { top: 44, right: 235, bottom: 48, left: 170 };
const pw = width - m.left - m.right;
const ph = height - m.top - m.bottom;

const x = scaleLinear({ domain: [-0.55, 0.62], range: [0, pw] });
const rowStep = ph / rows.length;

function fmtSigned(v: number) {
  if (Math.abs(v) < 0.005) return '0.00';
  return v > 0 ? `+${v.toFixed(2)}` : `−${Math.abs(v).toFixed(2)}`;
}

export function GenreScoreMigration() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="题材评分"
      title="均分都在降，百合跌得比大盘少，奇幻/异世界跌得更多"
      description={`按首播年份分组，只看至少有 15 条带分实时短评的日本 TV。每部作品权重相同，早年和近年的大盘均分分别是 ${base['08-14'].toFixed(2)} 分和 ${base['20-26'].toFixed(2)} 分。`}
    >
      <div className={c.bodyWideLeft}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>各题材均分比同期大盘高或低多少（分）</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={16} height={14} aria-hidden="true">
                    <Circle cx={8} cy={7} r={5.5} fill={blueColor} />
                  </Chart>
                  2008〜2014
                </span>
                <span>
                  <Chart width={16} height={14} aria-hidden="true">
                    <Circle cx={8} cy={7} r={5.5} fill={accentColor} />
                  </Chart>
                  2020〜2026（走强或持平）
                </span>
                <span>
                  <Chart width={16} height={14} aria-hidden="true">
                    <Circle cx={8} cy={7} r={5.5} fill={warmColor} />
                  </Chart>
                  2020〜2026（走弱）
                </span>
              </div>
            </div>
            <Chart
              width={width}
              height={height}
              className={c.chart}
              role="img"
              aria-label="11 类题材的均分与同期大盘的分差。百合从低 0.03 分变成高 0.38 分，奇幻/异世界从高 0.02 分变成低 0.18 分。"
            >
              <Group left={m.left} top={m.top}>
                <GridColumns scale={x} tickValues={[-0.4, -0.2, 0, 0.2, 0.4, 0.6]} height={ph} stroke="currentColor" strokeOpacity={0.08} />
                <Line from={{ x: x(0), y: -12 }} to={{ x: x(0), y: ph }} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="5 5" strokeWidth={1.5} />
                <text x={x(0)} y={-20} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 17 }}>
                  与同期大盘持平
                </text>
                <text x={pw + 14} y={-20} className={c.svgMuted} style={{ fontSize: 17 }}>
                  分差变化（入选部数）
                </text>

                <AxisBottom
                  top={ph}
                  scale={x}
                  tickValues={[-0.4, -0.2, 0, 0.2, 0.4, 0.6]}
                  tickFormat={v => Number(v) === 0 ? '0' : fmtSigned(Number(v))}
                  hideAxisLine
                  hideTicks
                  tickLength={0}
                  tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }}
                />

                {rows.map((r, i) => {
                  const cy = i * rowStep + rowStep / 2;
                  const x0 = x(r.e08);
                  const x2 = x(r.e20);
                  const up = r.delta >= 0;
                  const endCol = up ? accentColor : warmColor;
                  return (
                    <Group key={r.genre}>
                      <text x={-14} y={cy} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 19 }}>
                        {r.genre}
                      </text>
                      <Line from={{ x: x0, y: cy }} to={{ x: x2, y: cy }} stroke={endCol} strokeWidth={4} strokeOpacity={0.75} />
                      <Circle cx={x0} cy={cy} r={6} fill={blueColor} />
                      <Circle cx={x2} cy={cy} r={7} fill={endCol} />

                      <text
                        x={pw + 14}
                        y={cy}
                        dy="0.33em"
                        className={c.svgValue}
                        style={{ fill: endCol, fontSize: 18 }}
                      >
                        {fmtSigned(r.delta)}（{r.n08}→{r.n20}部）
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
            <strong>均分降了，百合怎么还算走强？</strong>
            <p>
              百合番的均分从 <strong>6.88 降到了 6.16</strong>，可同期大盘跌得更快。早年百合还比大盘低 0.03 分，近年反倒<span className={c.highlight}>高出 0.38 分</span>。相对大盘涨了 <strong>0.41 分</strong>，在这 11 类题材里涨幅最大。
            </p>
          </div>
          <div>
            <strong>奇幻/异世界跌到了大盘以下</strong>
            <p>
              入选作品从 <strong>70 部增至 646 部</strong>，均分从 6.93 降到 5.60。早年比大盘高 0.02 分，近年却<span className={c.highlightWarm}>低了 0.18 分</span>。差评理由里，嫌套路老、没新意的占比也多了 <strong style={{ whiteSpace: 'nowrap' }}>3.9 个百分点</strong>。
            </p>
          </div>
          <p className={c.transition}>日常/治愈两期都高出大盘约半分。那句“番看多了，就爱看点轻松的”，从近几年的好评里能看出来吗？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
