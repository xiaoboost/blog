import { AxisBottom, AxisLeft, Bar, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';

const rows = data.novelTrend;

const w = 1120;
const h1 = 290;
const h2 = 290;
const margin = { top: 24, right: 34, bottom: 42, left: 64 };
const pw = w - margin.left - margin.right;
const ph1 = h1 - margin.top - margin.bottom;
const ph2 = h2 - margin.top - margin.bottom;

const xBand = scaleBand({ domain: rows.map(r => r.period), range: [0, pw], padding: 0.26 });
const yCount = scaleLinear({ domain: [0, 170], range: [ph1, 0] });
const yScore = scaleLinear({ domain: [5.1, 7.6], range: [ph2, 0] });

const series = [
  { key: 'web' as const, label: 'Web 轻改', color: warmColor },
  { key: 'trad' as const, label: '传统轻小说改', color: blueColor },
  { key: 'lit' as const, label: '一般 / 文学小说改', color: accentColor },
];

export function NovelBreakdown() {
  const c = s2.classes;
  const groupW = xBand.bandwidth();
  const subW = (groupW - 12) / 3;

  return (
    <AnalysisPage
      eyebrow="三类小说改编"
      title="Web 轻改、传统轻改与一般小说，走向完全不同"
      description="统计 749 部日本普通 TV 小说改，按原作属性分为 Web 轻改、传统文库轻改与一般 / 文学小说改三类。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>入选部数</h3>
              <div className={c.legend}>
                {series.map(s => (
                  <span key={s.key}>
                    <Chart width={16} height={14} aria-hidden="true"><Bar x={0} y={1} width={14} height={12} fill={s.color} /></Chart>
                    {s.label}
                  </span>
                ))}
              </div>
            </div>
            <Chart width={w} height={h1} className={c.chart}
              role="img" aria-label="日本TV三类小说改各时期部数分组柱状图，Web轻改从2010至2014年的10部增至2020至2024年的151部，2025至2026年已达113部">
              <Group left={margin.left} top={margin.top}>
                <GridRows scale={yCount} tickValues={[0, 50, 100, 150]} width={pw} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yCount} tickValues={[0, 50, 100, 150]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={xBand} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                {rows.map((r) => {
                  const gx = xBand(r.period) ?? 0;
                  return (
                    <Group key={r.period}>
                      {series.map((s, si) => {
                        const cnt = r[s.key].count;
                        const bx = gx + si * (subW + 6);
                        const bh = ph1 - yCount(cnt);
                        return (
                          <Group key={s.key}>
                            <Bar x={bx} y={yCount(cnt)} width={subW} height={bh} fill={s.color} fillOpacity={0.85} rx={2} />
                            {cnt > 0 && (
                              <text x={bx + subW / 2} y={yCount(cnt) - 6} textAnchor="middle" className={c.svgMuted}
                                style={{ fontSize: 17, fill: s.key === 'web' && cnt >= 100 ? warmColor : undefined, fontWeight: cnt >= 100 ? 600 : 400 }}>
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
              <h3>平均分走势（样本 ≥ 5 部）</h3>
            </div>
            <Chart width={w} height={h2} className={c.chart}
              role="img" aria-label="三类小说改均分走势折线图，2020至2024年Web轻改5.57分、传统轻改5.94分、一般文学小说改6.09分">
              <Group left={margin.left} top={margin.top}>
                <GridRows scale={yScore} tickValues={[5.5, 6, 6.5, 7, 7.5]} width={pw} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yScore} tickValues={[5.5, 6, 6.5, 7, 7.5]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph2} scale={xBand} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                {series.map((s) => {
                  const pts = rows.filter(r => r[s.key].count >= 5 && r[s.key].mean !== null);
                  return (
                    <Group key={s.key}>
                      <LinePath
                        data={pts}
                        x={r => (xBand(r.period) ?? 0) + groupW / 2}
                        y={r => yScore(r[s.key].mean!)}
                        stroke={s.color}
                        strokeWidth={3.5}
                      />
                      {pts.map((r) => {
                        const cx = (xBand(r.period) ?? 0) + groupW / 2;
                        const cy = yScore(r[s.key].mean!);
                        let dx = 0;
                        let dy = -12;
                        if (r.period === '2010〜2014') {
                          if (s.key === 'lit') dy = -13;
                          else if (s.key === 'web') { dx = 28; dy = 6; }
                          else dy = 22;
                        } else if (r.period === '2015〜2019') {
                          if (s.key === 'lit') dy = -13;
                          else if (s.key === 'web') { dx = -24; dy = 20; }
                          else { dx = 24; dy = 20; }
                        } else if (r.period === '2020〜2024') {
                          if (s.key === 'lit') dy = -14;
                          else if (s.key === 'trad') { dx = -28; dy = 12; }
                          else dy = 22;
                        } else if (r.period === '2025〜2026') {
                          if (s.key === 'trad') dy = -13;
                          else if (s.key === 'web') { dx = -24; dy = 20; }
                          else { dx = 24; dy = 20; }
                        } else if (s.key === 'trad') {
                          dy = -12;
                        } else if (s.key === 'lit') {
                          dy = 22;
                        }
                        return (
                          <Group key={r.period}>
                            <Circle cx={cx} cy={cy} r={4.5} fill={s.color} />
                            <text x={cx + dx} y={cy + dy} textAnchor="middle" className={`${c.svgMuted} ${c.svgHalo}`} style={{ fill: s.color, fontSize: 18, fontWeight: 600 }}>
                              {r[s.key].mean!.toFixed(2)}
                            </text>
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

        <aside className={c.insights}>
          <div>
            <strong>Web 轻改接管供给，低分率逼近七成</strong>
            <p>Web 轻改从 2010〜2014 年的 10 部跃升至 2020〜2024 年的 151 部（占小说改 67%），2025〜2026 年仅两年已达 113 部，均分滑落至 5.57 / 5.49，低于 6 分占比升至 67.5% / 72.6%。</p>
          </div>
          <div>
            <strong>传统轻改收缩，一般小说早期维持高基线</strong>
            <p>传统文库轻小说改从峰值 104 部缩至 2020〜2024 年的 58 部，均分比同期 Web 轻改高 0.37 分，2025〜2026 年高 0.18 分；《冰菓》《四叠半》《上低音号》等一般文学小说改体量虽小，2005〜2014 均分超 7.0 且无一部低于 6 分。</p>
          </div>
          <p className={c.transition}>接下来看同样跌幅明显的“游戏改”和“原创动画”。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
