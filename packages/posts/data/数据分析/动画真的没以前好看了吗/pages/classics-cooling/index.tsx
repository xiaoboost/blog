import { AxisBottom, Bar, Chart, GridColumns, Group, Line, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section5-data.json';

const decs = data.cooling.decades;
const genres = data.cooling.genres;

// Top matrix: 4 work decades x (overall + 3 join eras in 20-26)
const wTop = 1140;
const hTop = 234;
const cellW = 192;
const cellH = 42;
const leftM = 200;
const topM = 38;

// Bottom chart: 12 genres cooling bar chart (locked classics <=2014, plus <=2007 marker)
const wBot = 1140;
const hBot = 400;
const mBot = { top: 12, right: 194, bottom: 38, left: 168 };
const pwBot = wBot - mBot.left - mBot.right;
const phBot = hBot - mBot.top - mBot.bottom;
const xBot = scaleLinear({ domain: [-0.62, 0], range: [0, pwBot] });
const rowH = phBot / genres.length;

function fmtSigned(v: number) {
  if (Math.abs(v) < 0.005) return '0.00';
  return v > 0 ? `+${v.toFixed(2)}` : `−${Math.abs(v).toFixed(2)}`;
}

const cols = [
  { key: 'all', label: '近年全体' },
  { key: '08-14', label: '08〜14 注册' },
  { key: '15-19', label: '15〜19 注册' },
  { key: '20-26', label: '20〜26 注册' },
] as const;

export function ClassicsCooling() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="老片的评分变化"
      title="同一批老动画，八成在近年的短评里得分更低"
      description={`选取 ${data.meta.lockedWorks.toLocaleString('zh-CN')} 部老动画，早期（2009〜2014）和近年（2020〜2026）各有至少 30 条带分短评，每部作品等权。`}
    >
      <div className={c.bodyWideLeft}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: 254 }}>
            <div className={c.panelHeader} style={{ marginBottom: 4 }}>
              <h3>按首播年代看，近年均分比早期全体低多少？</h3>
              <span className={c.legend}>各注册组每部 ≥ 5 条短评</span>
            </div>
            <Chart
              width={wTop}
              height={hTop}
              className={c.chart}
              role="img"
              aria-label="按首播年代和近年评论者注册时间分组，各组均与该作早期全体短评均分比较"
            >
              <Group left={leftM} top={topM}>
                <text x={-14} y={-12} textAnchor="end" className={c.svgMuted} style={{ fontSize: 18 }}>首播年代</text>
                {cols.map((col, ci) => (
                  <text key={col.key} x={ci * cellW + (cellW - 10) / 2} y={-12} textAnchor="middle" className={c.svgLabel} style={{ fontSize: 17, fontWeight: 600 }}>
                    {col.label}
                  </text>
                ))}
                <text x={4 * cellW + 82} y={-12} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 18 }}>
                  降分作品占比
                </text>

                {decs.map((row, ri) => {
                  const ry = ri * (cellH + 6);
                  const vals = [row.delta, row.genDelta['08-14'], row.genDelta['15-19'], row.genDelta['20-26']];
                  return (
                    <Group key={row.decade} top={ry}>
                      <text x={-12} y={cellH / 2} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 17.5 }}>
                        {row.label}（{row.works}部）
                      </text>
                      {vals.map((v, vi) => {
                        const op = Math.min(0.86, Math.max(0.18, Math.abs(v) / 0.56));
                        const isDark = op >= 0.5;
                        return (
                          <Group key={vi} left={vi * cellW}>
                            <Bar x={0} y={0} width={cellW - 10} height={cellH} rx={5} fill={warmColor} fillOpacity={op} />
                            <text x={(cellW - 10) / 2} y={cellH / 2} dy="0.33em" textAnchor="middle" style={{ fill: isDark ? '#ffffff' : 'currentColor', fontSize: 17.5, fontWeight: 700 }}>
                              {fmtSigned(v)}
                            </text>
                          </Group>
                        );
                      })}
                      <text x={4 * cellW + 82} y={cellH / 2} dy="0.33em" textAnchor="middle" className={c.svgValue} style={{ fontSize: 18 }}>
                        {row.dropShare.toFixed(1)}%
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel} style={{ flex: 400 }}>
            <div className={c.panelHeader} style={{ marginBottom: 2 }}>
              <h3>各题材的均分变化（分）</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={24} height={16} aria-hidden="true">
                    <Bar x={0} y={2} width={24} height={12} fill={blueColor} rx={2} />
                  </Chart>
                  全部入选老片
                </span>
                <span>
                  <Chart width={8} height={20} aria-hidden="true">
                    <Bar x={1} y={0} width={6} height={20} fill={accentColor} rx={2} />
                  </Chart>
                  2007 年及以前首播
                </span>
              </div>
            </div>
            <Chart
              width={wBot}
              height={hBot}
              className={c.chart}
              role="img"
              aria-label="12类题材的两期均分变化。科幻机战平均低0.46分，日常治愈平均低0.25分。"
            >
              <Group left={mBot.left} top={mBot.top}>
                <GridColumns scale={xBot} tickValues={[-0.6, -0.4, -0.2, 0]} height={phBot} stroke="currentColor" strokeOpacity={0.08} />
                <Line from={{ x: xBot(0), y: 0 }} to={{ x: xBot(0), y: phBot }} stroke="currentColor" strokeOpacity={0.3} strokeWidth={1.5} />
                <AxisBottom
                  top={phBot}
                  scale={xBot}
                  tickValues={[-0.6, -0.4, -0.2, 0]}
                  tickFormat={v => Number(v) === 0 ? '0' : fmtSigned(Number(v))}
                  hideAxisLine
                  hideTicks
                  tickLength={0}
                  tickLabelProps={{ ...tickStyle, fontSize: 17, dy: 4 }}
                />

                {genres.map((g, gi) => {
                  const cy = gi * rowH + rowH / 2;
                  const xAll = xBot(g.deltaAll);
                  const x07 = xBot(g.delta07);
                  const bw = xBot(0) - xAll;
                  const bh = 17;
                  return (
                    <Group key={g.genre}>
                      <text x={-12} y={cy} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 17.5 }}>
                        {g.genre}
                      </text>
                      <Bar x={xAll} y={cy - bh / 2} width={bw} height={bh} rx={3} fill={blueColor} fillOpacity={0.8} />
                      <Bar x={x07 - 3} y={cy - 11} width={6} height={22} rx={2} fill={accentColor} />
                      <text x={pwBot + 80} y={cy} dy="0.33em" textAnchor="end" className={c.svgValue} style={{ fill: blueColor, fontSize: 18 }}>
                        {fmtSigned(g.deltaAll)}
                      </text>
                      <text x={pwBot + 170} y={cy} dy="0.33em" textAnchor="end" className={c.svgValue} style={{ fill: accentColor, fontSize: 18 }}>
                        {fmtSigned(g.delta07)}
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
            <strong>1,339 部里，1,079 部降了分</strong>
            <p>
              这批老片平均降了 <strong>0.35 分</strong>。四个年代里，2000〜2007 年首播的作品降得最多，平均低了 <strong>0.45 分</strong>。
            </p>
          </div>
          <div>
            <strong>科幻机战降得最多</strong>
            <p>
              科幻机战平均降了 <strong>0.46 分</strong>，日常治愈降了 <strong>0.25 分</strong>。只看 2007 年及以前的动画，音乐偶像类的降幅达到 <strong>0.58 分</strong>。
            </p>
          </div>
          <p className={c.transition}>把两期短评都够多的老片挑出来，哪部涨得最多？哪部跌得最狠？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
