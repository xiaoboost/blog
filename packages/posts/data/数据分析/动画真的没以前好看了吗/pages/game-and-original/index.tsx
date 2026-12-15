import { AxisBottom, AxisLeft, Bar, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, mutedColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';

const games = data.gameTrend;
const origs = data.origTrend;

const w = 1120;
const h1 = 310;
const h2 = 310;
const margin = { top: 24, right: 34, bottom: 42, left: 64 };
const pw = w - margin.left - margin.right;
const ph1 = h1 - margin.top - margin.bottom;
const ph2 = h2 - margin.top - margin.bottom;

const xGame = scaleBand({ domain: games.map(r => r.period), range: [0, pw], padding: 0.26 });
const yGame = scaleLinear({ domain: [0, 65], range: [ph1, 0] });

const xOrig = scaleBand({ domain: origs.map(r => r.period), range: [0, pw], padding: 0.22 });
const yOrig = scaleLinear({ domain: [4.8, 7.2], range: [ph2, 0] });

const gameSeries = [
  { key: 'gal' as const, label: 'GAL 改', color: accentColor },
  { key: 'mobile' as const, label: '手游 / 页游改', color: warmColor },
  { key: 'console' as const, label: '主机 / PC / 街机', color: blueColor },
  { key: 'otome' as const, label: '乙女 / 女性向', color: mutedColor },
];

export function GameAndOriginal() {
  const c = s2.classes;
  const gBandW = xGame.bandwidth();
  const gSubW = (gBandW - 18) / 4;
  const oBandW = xOrig.bandwidth();
  const mediaPts = origs.filter(r => r.media.count >= 10 && r.media.mean !== null);

  return (
    <AnalysisPage
      eyebrow="游戏与原创"
      title="游戏改从 GAL 转向手游，纯原创剥离企划后跌得更狠"
      description="这里只看日本普通 TV 动画。游戏改按原作平台分为四类，原创动画中的跨媒介和偶像企划单独统计。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>游戏改部数构成</h3>
              <div className={c.legend}>
                {gameSeries.map(s => (
                  <span key={s.key}>
                    <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={s.color} /></Chart>
                    {s.label}
                  </span>
                ))}
              </div>
            </div>
            <Chart width={w} height={h1} className={c.chart}
              role="img" aria-label="日本TV游戏改四类子类各时期部数，GAL改从48部降至11部，手游页游改升至55与43部">
              <Group left={margin.left} top={margin.top}>
                <GridRows scale={yGame} tickValues={[0, 20, 40, 60]} width={pw} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yGame} tickValues={[0, 20, 40, 60]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={xGame} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                {games.map((r) => {
                  const gx = xGame(r.period) ?? 0;
                  return (
                    <Group key={r.period}>
                      {gameSeries.map((s, si) => {
                        const cnt = r[s.key].count;
                        const bx = gx + si * (gSubW + 6);
                        const bh = ph1 - yGame(cnt);
                        return (
                          <Group key={s.key}>
                            <Bar x={bx} y={yGame(cnt)} width={gSubW} height={bh} fill={s.color} fillOpacity={0.85} rx={2} />
                            {cnt > 0 && (
                              <text x={bx + gSubW / 2} y={yGame(cnt) - 6} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 17 }}>
                                {cnt}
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
            <div className={c.panelHeader}>
              <h3>原创均分走势</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={30} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 30, y: 7 }} stroke={warmColor} strokeWidth={3.5} />
                    <Circle cx={15} cy={7} r={3.5} fill={warmColor} />
                  </Chart>
                  纯动画原创
                </span>
                <span>
                  <Chart width={30} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 30, y: 7 }} stroke={accentColor} strokeWidth={3.5} />
                    <Circle cx={15} cy={7} r={3.5} fill={accentColor} />
                  </Chart>
                  跨媒介 / 偶像企划
                </span>
              </div>
            </div>
            <Chart width={w} height={h2} className={c.chart}
              role="img" aria-label="纯动画原创与跨媒介偶像企划均分对比，2010至2024年纯动画原创从6.74跌至5.60，跌幅大于跨媒介企划的6.53至5.85">
              <Group left={margin.left} top={margin.top}>
                <GridRows scale={yOrig} tickValues={[5.0, 5.5, 6.0, 6.5, 7.0]} width={pw} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yOrig} tickValues={[5.0, 5.5, 6.0, 6.5, 7.0]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph2} scale={xOrig} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                <LinePath data={origs} x={r => (xOrig(r.period) ?? 0) + oBandW / 2} y={r => yOrig(r.pure.mean!)} stroke={warmColor} strokeWidth={3.5} />
                <LinePath data={mediaPts} x={r => (xOrig(r.period) ?? 0) + oBandW / 2} y={r => yOrig(r.media.mean!)} stroke={accentColor} strokeWidth={3.5} />

                {origs.map((r) => {
                  const cx = (xOrig(r.period) ?? 0) + oBandW / 2;
                  const cy = yOrig(r.pure.mean!);
                  const below = r.period === '2015〜2019' || r.period === '2020〜2024';
                  return (
                    <Group key={r.period}>
                      <Circle cx={cx} cy={cy} r={4.5} fill={warmColor} />
                      <text x={cx} y={cy + (below ? 22 : -11)} textAnchor="middle" className={`${c.svgMuted} ${c.svgHalo}`} style={{ fill: warmColor, fontSize: 18, fontWeight: 600 }}>
                        {r.pure.mean!.toFixed(2)}
                      </text>
                    </Group>
                  );
                })}
                {mediaPts.map((r) => {
                  const cx = (xOrig(r.period) ?? 0) + oBandW / 2;
                  const cy = yOrig(r.media.mean!);
                  const isLast = r.period === '2025〜2026';
                  const dx = isLast ? -28 : 0;
                  const dy = isLast ? 5 : (r.period === '2010〜2014' ? 22 : -11);
                  return (
                    <Group key={r.period}>
                      <Circle cx={cx} cy={cy} r={4.5} fill={accentColor} />
                      <text x={cx + dx} y={cy + dy} textAnchor="middle" className={`${c.svgMuted} ${c.svgHalo}`} style={{ fill: accentColor, fontSize: 18, fontWeight: 600 }}>
                        {r.media.mean!.toFixed(2)}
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
            <strong>GAL 改退潮，手游接棒但均分跌至 5.55</strong>
            <p>GAL 改从 2005〜2009 年的 48 部缩至 2020〜2024 年的 11 部；手游/页游改成为主力（43 部，均分 5.55，&lt;6 分占 67.4%）。不过 2020〜2024 年四类游戏改里，有三类均分落到 5.5〜5.8 区间，乙女/女性向仅有的两部均分更低，只有 4.75。</p>
          </div>
          <div>
            <strong>跨媒介企划并非拉低原创的主因</strong>
            <p>将偶像、音乐与多媒体企划单独统计后，2010〜2014 至 2020〜2024 年纯动画原创均分从 6.74 跌至 5.60（−1.14 分，&lt;6 分达 60.1%），跌幅反大于跨媒介企划（6.53 → 5.85）。</p>
          </div>
          <p className={c.transition}>来源结构之外，动画的篇幅长度与制作公司格局是否也发生了同步变化？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
