import { AxisBottom, AxisLeft, Bar, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section3-data.json';

const sc = data.scope;
const annual = sc.annualCompare;
const joins = sc.joinCurve;

// Top chart: Full-site mean vs Comment mean (2000-2026)
const w1 = 1120;
const h1 = 325;
const m1 = { top: 24, right: 34, bottom: 42, left: 66 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const xYear = scaleBand({ domain: annual.map(r => r.year), range: [0, pw1], padding: 0.15 });
const yScore = scaleLinear({ domain: [5.5, 7.2], range: [ph1, 0] });
const yearTicks1 = [2000, 2005, 2010, 2015, 2020, 2026];

// Bottom chart: Registered users by join year (2008-2026)
const w2 = 1120;
const h2 = 300;
const m2 = { top: 56, right: 24, bottom: 42, left: 66 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const xJoin = scaleBand({ domain: joins.map(r => r.year), range: [0, pw2], padding: 0.24 });
const yUsers = scaleLinear({ domain: [0, 14000], range: [ph2, 0] });

function joinColor(y: number) {
  if (y <= 2014) return blueColor;
  if (y <= 2019) return accentColor;
  return warmColor;
}

function spanMid(start: number, end: number) {
  const x1 = xJoin(start) ?? 0;
  const x2 = (xJoin(end) ?? 0) + xJoin.bandwidth();
  return { x1, x2, mid: (x1 + x2) / 2 };
}

const sp1 = spanMid(2008, 2014);
const sp2 = spanMid(2015, 2019);
const sp3 = spanMid(2020, 2026);

const r2010 = annual.find(r => r.year === 2010)!;
const r2024 = annual.find(r => r.year === 2024)!;

export function AudienceScope() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="观察对象"
      title="我们怎么看观众？从 311 万条短评入手"
      description={`入选动画里有 ${sc.nsfw404.toLocaleString('zh-CN')} 部标为 NSFW，公开页看不到评论。我们收集了其余 ${sc.nonNsfw.toLocaleString('zh-CN')} 部动画在 Bangumi 上公开的短评和长评。`}
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>全站总均分 vs 留评均分</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={28} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 28, y: 7 }} stroke={blueColor} strokeWidth={3.5} />
                    <Circle cx={14} cy={7} r={3.5} fill={blueColor} />
                  </Chart>
                  全站总均分
                </span>
                <span>
                  <Chart width={28} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 28, y: 7 }} stroke={warmColor} strokeWidth={3.5} />
                    <Circle cx={14} cy={7} r={3.5} fill={warmColor} />
                  </Chart>
                  留评均分
                </span>
              </div>
            </div>
            <Chart
              width={w1}
              height={h1}
              className={c.chart}
              role="img"
              aria-label="2000至2026年全站总均分与留评均分对比折线图，9050部作品相关系数0.968，平均仅差负0.10分"
            >
              <Group left={m1.left} top={m1.top}>
                <GridRows scale={yScore} tickValues={[5.5, 6.0, 6.5, 7.0]} width={pw1} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yScore} tickValues={[5.5, 6.0, 6.5, 7.0]} tickFormat={v => Number(v).toFixed(1)} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={xYear} tickValues={yearTicks1} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                <LinePath data={annual} x={r => (xYear(r.year) ?? 0) + xYear.bandwidth() / 2} y={r => yScore(r.fullMean)} stroke={blueColor} strokeWidth={3.5} />
                <LinePath data={annual} x={r => (xYear(r.year) ?? 0) + xYear.bandwidth() / 2} y={r => yScore(r.commentMean)} stroke={warmColor} strokeWidth={3.2} />

                {[r2010, r2024].map((r) => {
                  const cx = (xYear(r.year) ?? 0) + xYear.bandwidth() / 2;
                  const yF = yScore(r.fullMean);
                  const yC = yScore(r.commentMean);
                  const is10 = r.year === 2010;
                  return (
                    <Group key={r.year}>
                      <Circle cx={cx} cy={yF} r={4.5} fill={blueColor} />
                      <Circle cx={cx} cy={yC} r={4.5} fill={warmColor} />
                      <text x={cx} y={yF - 12} textAnchor="middle" className={`${c.svgMuted} ${c.svgHalo}`} style={{ fill: blueColor, fontWeight: 600 }}>
                        {r.fullMean.toFixed(2)}
                      </text>
                      <text x={is10 ? cx + 8 : cx} y={yC + 24} textAnchor={is10 ? 'start' : 'middle'} className={`${c.svgMuted} ${c.svgHalo}`} style={{ fill: warmColor, fontWeight: 600 }}>
                        {r.commentMean.toFixed(2)}（{r.diff.toFixed(2)}）
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>留评用户的注册年份分布</h3>
            </div>
            <Chart
              width={w2}
              height={h2}
              className={c.chart}
              role="img"
              aria-label="2008至2026年各注册年份留评用户人数柱状图，2020年后大幅扩圈，2022至2025年每年新增均超1万人"
            >
              <Group left={m2.left} top={m2.top}>
                <GridRows scale={yUsers} tickValues={[0, 5000, 10000]} width={pw2} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yUsers} tickValues={[0, 5000, 10000]} tickFormat={v => v === 0 ? '0' : `${Number(v) / 1000}k`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph2} scale={xJoin} tickValues={[2008, 2011, 2014, 2017, 2020, 2023, 2026]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                <Bar x={sp1.x1 - 4} y={-6} width={sp1.x2 - sp1.x1 + 8} height={ph2 + 6} fill={blueColor} fillOpacity={0.07} rx={4} />
                <Bar x={sp2.x1 - 4} y={-6} width={sp2.x2 - sp2.x1 + 8} height={ph2 + 6} fill={accentColor} fillOpacity={0.07} rx={4} />
                <Bar x={sp3.x1 - 4} y={-6} width={sp3.x2 - sp3.x1 + 8} height={ph2 + 6} fill={warmColor} fillOpacity={0.07} rx={4} />

                <text x={sp1.mid} y={-28} textAnchor="middle" fill={blueColor} style={{ fontSize: 20, fontWeight: 600 }}>建站早期 · 2008〜2014</text>
                <text x={sp1.mid} y={-9} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 17 }}>年均约 2.4 千人</text>

                <text x={sp2.mid} y={-28} textAnchor="middle" fill={accentColor} style={{ fontSize: 20, fontWeight: 600 }}>平稳期 · 2015〜2019</text>
                <text x={sp2.mid} y={-9} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 17 }}>年均约 4.0 千人</text>

                <text x={sp3.mid} y={-28} textAnchor="middle" fill={warmColor} style={{ fontSize: 20, fontWeight: 600 }}>扩圈期 · 2020〜2026</text>
                <text x={sp3.mid} y={-9} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 17 }}>2022 后年超 1 万人</text>

                {joins.map((r) => {
                  const bx = xJoin(r.year) ?? 0;
                  const fill = joinColor(r.year);
                  return (
                    <Bar key={r.year} x={bx} y={yUsers(r.users)} width={xJoin.bandwidth()} height={ph2 - yUsers(r.users)} fill={fill} fillOpacity={0.86} rx={2} />
                  );
                })}
              </Group>
            </Chart>
          </figure>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>按作品比较，留评均分平均低 0.10 分</strong>
            <p>
              这 311 万条短评来自 10.6 万名用户。他们的打分和全站差多少？逐部比较，留评均分与全站均分高度相关（<strong>r = 0.968</strong>）。每部作品等权，留评用户平均给了 6.32 分，全站为 6.42 分。
            </p>
          </div>
          <div>
            <strong>按注册年份分三组</strong>
            <p>
              按这些账号的注册年份，分为 2008〜2014、2015〜2019 和 2020〜2026 三组。后面比较个人打分时使用 286.5 万条带分短评，观察全站票数分布时另作标注。
            </p>
          </div>
          <p className={c.transition}>先看谁在写追番短评。十年前和今天，分别是哪一代用户写得最多？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
