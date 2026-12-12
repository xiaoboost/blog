import { AxisBottom, Bar, Chart, GridColumns, Group, Line, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section3-data.json';

const taste = data.watchCountTaste;
const baseGap = taste.baselineGap; // -0.306
const items = taste.titleExamples;

type Item = (typeof items)[number];

const groups: { key: Item['group']; title: string; color: string; rows: Item[] }[] = [
  { key: 'controversial', title: '高争议话题作（老鸟更不易打极低分）', color: accentColor, rows: items.filter(r => r.group === 'controversial') },
  { key: 'classic', title: '经典强剧情作（老鸟相对更认可）', color: blueColor, rows: items.filter(r => r.group === 'classic') },
  { key: 'light', title: '轻松日常与治愈喜剧（老鸟并无偏爱）', color: warmColor, rows: items.filter(r => r.group === 'light') },
];

const width = 1180;
const height = 650;
const margin = { top: 42, right: 145, bottom: 46, left: 210 };
const pw = width - margin.left - margin.right;
const ph = height - margin.top - margin.bottom;

const x = scaleLinear({ domain: [-1.52, 1.02], range: [0, pw] });
const xBase = x(baseGap);
const xZero = x(0);

// Compute y positions with clean section headers (total height = 540 < ph 562)
type LayoutRow =
  | { kind: 'header'; y: number; title: string; color: string }
  | { kind: 'item'; y: number; item: Item; color: string };

const layoutRows: LayoutRow[] = [];
let cursor = 4;
const headerH = 24;
const rowH = 27.5;
const groupGap = 12;

groups.forEach((g, gi) => {
  if (gi > 0) cursor += groupGap;
  layoutRows.push({ kind: 'header', y: cursor, title: g.title, color: g.color });
  cursor += headerH;
  g.rows.forEach((item) => {
    layoutRows.push({ kind: 'item', y: cursor, item, color: g.color });
    cursor += rowH;
  });
});

export function WatchCountTaste() {
  const c = s2.classes;
  const barH = 17;

  return (
    <AnalysisPage
      eyebrow="偏好分化"
      title="看得越多，越偏爱轻松日常吗？"
      description="对比高阅片量（500+ 部）与轻度观众（<150 部）对高人气作品的原始均分差，虚线为全站基线（高阅片量平均低 0.31 分）。"
    >
      <div className={c.bodyWideLeft}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <Chart
              width={width}
              height={height}
              className={c.chart}
              role="img"
              aria-label="高阅片量500部以上与轻度观众150部以下在三类代表作品上的均分对比图，轻松日常并无偏爱，真正拉开正向差距的是高争议话题作"
            >
              <Group left={margin.left} top={margin.top}>
                <GridColumns scale={x} tickValues={[-1.0, -0.5, 0, 0.5]} height={ph} stroke="currentColor" strokeOpacity={0.08} />
                <AxisBottom
                  top={ph}
                  scale={x}
                  tickValues={[-1.0, -0.5, 0, 0.5]}
                  tickFormat={v => Number(v) === 0 ? '0' : (Number(v) > 0 ? `+${Number(v).toFixed(1)}` : `−${Math.abs(Number(v)).toFixed(1)}`)}
                  hideAxisLine
                  hideTicks
                  tickLength={0}
                  tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }}
                />

                {/* Zero line (equal raw score) */}
                <Line from={{ x: xZero, y: -14 }} to={{ x: xZero, y: ph }} stroke="currentColor" strokeOpacity={0.28} strokeWidth={1.5} />
                <text x={xZero} y={-22} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 17 }}>
                  原始分持平 (0)
                </text>

                {/* Baseline dashed line (-0.31) */}
                <Line from={{ x: xBase, y: -14 }} to={{ x: xBase, y: ph }} stroke={warmColor} strokeOpacity={0.75} strokeWidth={2} strokeDasharray="5 5" />
                <text x={xBase - 6} y={-22} textAnchor="end" style={{ fill: warmColor, fontSize: 17, fontWeight: 600 }}>
                  全站基线 (−0.31)
                </text>

                {layoutRows.map((entry, idx) => {
                  if (entry.kind === 'header') {
                    return (
                      <text key={`h-${idx}`} x={-margin.left + 8} y={entry.y + 14} style={{ fill: entry.color, fontSize: 18, fontWeight: 600 }}>
                        {entry.title}
                      </text>
                    );
                  }
                  const { item, color } = entry;
                  const cy = entry.y + rowH / 2;
                  const xVal = x(item.rawDiff);
                  const bx = Math.min(xBase, xVal);
                  const bw = Math.max(2, Math.abs(xVal - xBase));
                  const isRight = item.rawDiff >= baseGap;
                  const scoreText = `${item.lowMean.toFixed(2)} → ${item.highMean.toFixed(2)}`;
                  return (
                    <Group key={item.id}>
                      <text x={-14} y={cy} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 19 }}>
                        {item.label}
                      </text>
                      <Bar x={bx} y={cy - barH / 2} width={bw} height={barH} fill={color} fillOpacity={0.85} rx={3} />
                      <text
                        x={isRight ? xVal + 9 : xVal - 9}
                        y={cy}
                        dy="0.33em"
                        textAnchor={isRight ? 'start' : 'end'}
                        className={c.svgMuted}
                        style={{ fontSize: 16.5, fill: item.group === 'controversial' ? accentColor : undefined, fontWeight: item.group === 'controversial' ? 600 : 400 }}
                      >
                        {scoreText}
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
            <strong>并不支持“越看越偏爱轻松日常”</strong>
            <p>
              扣掉高阅片量整体严 0.31 分的底色后，纯题材的净分差几乎都在 <strong>±0.1 分</strong>以内（百合仅 +0.01、日常 −0.03、治愈 −0.04）。轻松日常与治愈喜剧并没有在高阅片量群体中占便宜，反而是经典强剧情作相对更稳。
            </p>
          </div>
          <div>
            <strong>真正拉开差距的是“情绪免疫”</strong>
            <p>
              高阅片量连原始分都反超新人的作品，清一色是舆论争议作——如《上低音号 第三季》（4.49 → <span className={c.highlight}>5.33</span>）、《全员恶玉》（4.29 → 4.82）、《Ave Mujica》（3.69 → 4.02）。阅片越多，越不容易跟着风波打 1〜2 分，也不容易随手给情感作甩 9〜10 分。
            </p>
          </div>
          <p className={c.transition}>既然争议作能拉开 1 分以上的落差，那全站近年激增的 1〜2 分，究竟集中在热门大作，还是冷门腰部？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
