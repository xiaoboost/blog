import { AxisBottom, AxisLeft, Bar, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { Table, type TableColumn } from '@blog/mdx-slide';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';

type Row = (typeof data.chinaTrend)[number];
const rows = data.chinaTrend;

const width = 1120;
const height = 365;
const margin = { top: 28, right: 64, bottom: 44, left: 64 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;

const xBand = scaleBand({ domain: rows.map(r => r.period), range: [0, plotWidth], padding: 0.34 });
const yCount = scaleLinear({ domain: [0, 400], range: [plotHeight, 0] });
const yScore = scaleLinear({ domain: [4.8, 6.7], range: [plotHeight, 0] });

const columns: TableColumn<Row>[] = [
  { key: 'period', heading: '发行时期', rowHeader: true, render: r => r.period },
  { key: 'total', heading: '入选作品', render: r => `${r.total} 部` },
  { key: 'mean', heading: '整体均分', render: r => <span className={s2.classes.highlight}>{r.mean.toFixed(2)}</span> },
  { key: 'web', heading: '网文 / 小说改', render: r => `${r.webNovel} 部（${r.webNovelMean?.toFixed(2) ?? '—'}）` },
  { key: 'orig', heading: '原创 / 漫改', render: r => `${r.original} / ${r.manga} 部` },
];

export function ChinaContrast() {
  const c = s2.classes;
  const barW = xBand.bandwidth();

  return (
    <AnalysisPage
      eyebrow="国产对照"
      title="国产动画情况如何？"
      description="2010 年以来，国产动画入选体量翻倍，均分从 6.01 缓升至 6.17，走势与同期日本 TV 相反。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: '0 0 auto' }}>
            <div className={c.panelHeader}>
              <div className={c.legend}>
                <span>
                  <Chart width={16} height={14} aria-hidden="true"><Bar x={0} y={1} width={14} height={12} fill={warmColor} fillOpacity={0.85} /></Chart>
                  网文 / 小说改
                </span>
                <span>
                  <Chart width={16} height={14} aria-hidden="true"><Bar x={0} y={1} width={14} height={12} fill={blueColor} fillOpacity={0.45} /></Chart>
                  其他国产
                </span>
                <span>
                  <Chart width={30} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 30, y: 7 }} stroke={accentColor} strokeWidth={3.5} />
                    <Circle cx={15} cy={7} r={3.5} fill={accentColor} />
                  </Chart>
                  整体均分
                </span>
              </div>
            </div>
            <Chart width={width} height={height} className={c.chart} style={{ flex: 'none', height: 'auto' }}
              role="img" aria-label="国产动画各时期入选部数与均分走势，2010至2026年均分从6.01缓升至6.17，网文改从1部增至133部">
              <Group left={margin.left} top={margin.top}>
                <GridRows scale={yCount} tickValues={[0, 100, 200, 300, 400]} width={plotWidth} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={yCount} tickValues={[0, 100, 200, 300, 400]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 20, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={plotHeight} scale={xBand} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 20, dy: 4 }} />

                {rows.map((r) => {
                  const bx = xBand(r.period) ?? 0;
                  const otherH = plotHeight - yCount(r.total - r.webNovel);
                  const webH = yCount(r.total - r.webNovel) - yCount(r.total);
                  return (
                    <Group key={r.period}>
                      <Bar x={bx} y={yCount(r.total - r.webNovel)} width={barW} height={otherH} fill={blueColor} fillOpacity={0.42} />
                      <Bar x={bx} y={yCount(r.total)} width={barW} height={webH} fill={warmColor} fillOpacity={0.85} />
                    </Group>
                  );
                })}

                <LinePath
                  data={rows}
                  x={r => (xBand(r.period) ?? 0) + barW / 2}
                  y={r => yScore(r.mean)}
                  stroke={accentColor}
                  strokeWidth={4}
                />
                {rows.map((r) => {
                  const cx = (xBand(r.period) ?? 0) + barW / 2;
                  const cy = yScore(r.mean);
                  return (
                    <Group key={r.period}>
                      <Circle cx={cx} cy={cy} r={5.5} fill={accentColor} />
                      <text x={cx} y={cy - 14} textAnchor="middle" className={`${c.svgValue} ${c.svgHalo}`} style={{ fill: accentColor }}>
                        {r.mean.toFixed(2)}
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center' }}>
            <Table className={c.compactTable} aria-label="国产动画各时期作品数与均分" rows={rows} rowKey={r => r.period} columns={columns} />
          </div>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>网文改接管增量，均分反升</strong>
            <p>2010〜2014 年国产网文 / 小说改仅 1 部，2020〜2024 年增至 133 部（均分 5.98），2025〜2026 年的 39 部进一步升至 6.35，与日本 Web 轻改走势相反。</p>
          </div>
          <div>
            <strong>解读需考虑站内自选择效应</strong>
            <p>Bangumi 核心用户以日漫受众为主，国产动画在站内更偏向固定受众或口碑出圈作品（达到 50 票门槛本身就是一层筛选），因此不能简单等同于全行业质量对比。</p>
          </div>
          <p className={c.transition}>排除外部板块干扰后，回到主力盘——评分走低是不是只发生在没人看的冷门番里？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
