import { AxisBottom, AxisLeft, Bar, Chart, GridRows, Group, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, mutedColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';

const rows = data.highScore80;

const w = 1120;
const h1 = 320;
const h2 = 295;
const margin = { top: 28, right: 36, bottom: 42, left: 64 };
const pw = w - margin.left - margin.right;
const ph1 = h1 - margin.top - margin.bottom;
const ph2 = h2 - margin.top - margin.bottom;

const xBand = scaleBand({ domain: rows.map(r => r.period), range: [0, pw], padding: 0.3 });
const yCount = scaleLinear({ domain: [0, 68], range: [ph1, 0] });
const yPct = scaleLinear({ domain: [0, 100], range: [ph2, 0] });

const sourceLegend = [
  { label: '漫画改', color: accentColor },
  { label: '原创', color: blueColor },
  { label: '小说改', color: warmColor },
  { label: '游戏改 / 其他', color: mutedColor },
];

export function HighScore80() {
  const c = s2.classes;
  const barW = xBand.bandwidth();

  return (
    <AnalysisPage
      eyebrow="高分结构"
      title="8.0 分以上的动画，越来越依赖续作"
      description="统计 1980〜2026 年全部 289 部 8.0 分及以上动画，2015 年以后总量未断崖下跌，但内部构成明显改写。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>作品总数与续作占比</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={accentColor} /></Chart>
                  独立新作
                </span>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={warmColor} fillOpacity={0.85} /></Chart>
                  续作 / 衍生
                </span>
              </div>
            </div>
            <Chart width={w} height={h1} className={c.chart}
              role="img" aria-label="8.0分以上动画各时期独立新作与续作堆叠柱状图，2015年后独立新作从31至33部降至14至16部，续作占比升至71%与66%">
              <Group left={margin.left} top={margin.top}>
                <GridRows scale={yCount} tickValues={[0, 20, 40, 60]} width={pw} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yCount} tickValues={[0, 20, 40, 60]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={xBand} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                {rows.map((r) => {
                  const bx = xBand(r.period) ?? 0;
                  const stH = ph1 - yCount(r.standalone);
                  const sqH = yCount(r.standalone) - yCount(r.total);
                  return (
                    <Group key={r.period}>
                      <Bar x={bx} y={yCount(r.standalone)} width={barW} height={stH} fill={accentColor} fillOpacity={0.88} />
                      <Bar x={bx} y={yCount(r.total)} width={barW} height={sqH} fill={warmColor} fillOpacity={0.85} />
                      <text x={bx + barW / 2} y={yCount(r.total) - 8} textAnchor="middle" className={c.svgValue} style={{ fontSize: 17 }}>
                        {`${r.total}（${Math.round(r.sequelShare)}%）`}
                      </text>
                      {r.standalone >= 10 && (
                        <text x={bx + barW / 2} y={yCount(r.standalone / 2)} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 17, fontWeight: 600 }}>
                          {r.standalone}
                        </text>
                      )}
                      {r.sequel >= 8 && (
                        <text x={bx + barW / 2} y={yCount(r.standalone + r.sequel / 2)} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 17, fontWeight: 600 }}>
                          {r.sequel}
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
              <h3>来源构成</h3>
              <div className={c.legend}>
                {sourceLegend.map(s => (
                  <span key={s.label}>
                    <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={s.color} fillOpacity={s.color === mutedColor ? 0.55 : 0.85} /></Chart>
                    {s.label}
                  </span>
                ))}
              </div>
            </div>
            <Chart width={w} height={h2} className={c.chart}
              role="img" aria-label="8.0分以上动画各时期来源构成堆叠图，原创占比从61.9%降至19.1%，漫画改长期稳占约一半">
              <Group left={margin.left} top={margin.top}>
                <GridRows scale={yPct} tickValues={[0, 25, 50, 75, 100]} width={pw} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yPct} tickValues={[0, 25, 50, 75, 100]} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph2} scale={xBand} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                {rows.map((r) => {
                  const bx = xBand(r.period) ?? 0;
                  const pManga = (100 * r.manga) / r.total;
                  const pOrig = (100 * r.original) / r.total;
                  const pNovel = (100 * r.novel) / r.total;
                  const y1 = yPct(pManga);
                  const y2 = yPct(pManga + pOrig);
                  const y3 = yPct(pManga + pOrig + pNovel);
                  return (
                    <Group key={r.period}>
                      <Bar x={bx} y={y1} width={barW} height={ph2 - y1} fill={accentColor} fillOpacity={0.85} />
                      <Bar x={bx} y={y2} width={barW} height={y1 - y2} fill={blueColor} fillOpacity={0.85} />
                      <Bar x={bx} y={y3} width={barW} height={y2 - y3} fill={warmColor} fillOpacity={0.85} />
                      <Bar x={bx} y={0} width={barW} height={y3} fill={mutedColor} fillOpacity={0.4} />
                      {pManga >= 16 && (
                        <text x={bx + barW / 2} y={yPct(pManga / 2)} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 16, fontWeight: 600 }}>
                          {`${Math.round(pManga)}%`}
                        </text>
                      )}
                      {pOrig >= 16 && (
                        <text x={bx + barW / 2} y={yPct(pManga + pOrig / 2)} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 16, fontWeight: 600 }}>
                          {`${Math.round(pOrig)}%`}
                        </text>
                      )}
                      {pNovel >= 15 && (
                        <text x={bx + barW / 2} y={yPct(pManga + pOrig + pNovel / 2)} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 16, fontWeight: 600 }}>
                          {`${Math.round(pNovel)}%`}
                        </text>
                      )}
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>续作升至七成，独立新作腰斩</strong>
            <p>8.0+ 中的续作占比从 1990〜1999 年的 17.2% 升至 2015〜2019 年的 70.8% 和 2020〜2026 年的 66.0%。剥离续作后，独立新作从 2005〜2014 年每五年 31〜33 部减半至 14〜16 部。</p>
          </div>
          <div>
            <strong>原创退守两成，漫改与小说改接盘</strong>
            <p>原创占 8.0+ 的比例从 80〜90 年代的 55%〜62% 降至 2020〜2026 年的 19.1%，漫画改长期稳占约一半，小说改升至两成出头。需注意续作高分也叠加了观众自筛选。</p>
          </div>
          <p className={c.transition}>把视线进一步收束到金字塔最尖端：全部 50 部 8.5 分以上作品长什么样？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
