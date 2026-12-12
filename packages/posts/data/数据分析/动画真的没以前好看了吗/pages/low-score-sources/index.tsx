import { AxisBottom, Bar, Chart, GridColumns, Group, scaleLinear } from '@blog/mdx-chart';
import { Table, type TableColumn } from '@blog/mdx-slide';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';

type Row = (typeof data.lowSources)[number];

const rows = data.lowSources;
const totalDelta = rows.reduce((sum, r) => sum + r.lowDelta, 0);

const width = 1120;
const height = 395;
const margin = { top: 14, right: 110, bottom: 42, left: 260 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;

const x = scaleLinear({ domain: [0, 380], range: [0, plotWidth] });
const rowHeight = plotHeight / rows.length;
const barHeight = Math.round(rowHeight * 0.54);

const columns: TableColumn<Row>[] = [
  { key: 'label', heading: '类别', rowHeader: true, render: r => r.label === '日本普通 TV' ? <span className={s2.classes.highlightWarm}>{r.label}</span> : r.label },
  { key: 'low', heading: '低于 6 分', render: r => `${r.low10} → ${r.low20} 部` },
  { key: 'delta', heading: '增量占比', render: r => `${(100 * r.lowDelta / totalDelta).toFixed(1)}%` },
  {
    key: 'mean',
    heading: '均分变化',
    render: r => {
      const diff = r.mean20 - r.mean10;
      const text = `${r.mean10.toFixed(2)} → ${r.mean20.toFixed(2)}`;
      if (r.label === '国产动画') return <span className={s2.classes.highlight}>{text}（+{diff.toFixed(2)}）</span>;
      if (r.label === '日本普通 TV') return <span className={s2.classes.highlightWarm}>{text}（−{Math.abs(diff).toFixed(2)}）</span>;
      return text;
    },
  },
];

export function LowScoreSources() {
  const c = s2.classes;
  return (
    <AnalysisPage
      eyebrow="低分来源"
      title="新增的 6 分以下动画，主要来自哪里？"
      description={`2010〜2014 年至 2020〜2024 年，低于 6 分的作品净增 ${totalDelta} 部（459 → 984 部）。`}
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: '0 0 auto' }}>
            <Chart width={width} height={height} className={c.chart} style={{ flex: 'none', height: 'auto' }}
              role="img" aria-label="2010至2014年到2020至2024年各类别低于6分作品净增量条形图，日本普通TV净增351部，占全部增量的66.9%">
              <Group left={margin.left} top={margin.top}>
                <GridColumns scale={x} tickValues={[0, 100, 200, 300]} height={plotHeight} stroke="currentColor" strokeOpacity={0.1} />
                <AxisBottom top={plotHeight} scale={x} tickValues={[0, 100, 200, 300]} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 20, dy: 4 }} />
                {rows.map((row, i) => {
                  const yPos = i * rowHeight + (rowHeight - barHeight) / 2;
                  const fill = row.label === '日本普通 TV' ? warmColor : row.label === '国产动画' ? accentColor : blueColor;
                  return (
                    <Group key={row.label}>
                      <text x={-14} y={yPos + barHeight / 2} dy="0.33em" textAnchor="end" className={c.svgLabel}
                        style={{ fontWeight: row.label === '日本普通 TV' ? 600 : 400 }}>
                        {row.label}
                      </text>
                      <Bar x={0} y={yPos} width={x(row.lowDelta)} height={barHeight} fill={fill} fillOpacity={row.label === '日本普通 TV' ? 0.92 : 0.65} rx={3} />
                      <text x={x(row.lowDelta) + 10} y={yPos + barHeight / 2} dy="0.33em" className={c.svgValue}
                        style={{ fill: row.label === '日本普通 TV' ? warmColor : undefined }}>
                        +{row.lowDelta} 部
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>
          <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center' }}>
            <Table className={c.compactTable} aria-label="各类别低于 6 分部数与均分变化" rows={rows} rowKey={r => r.label} columns={columns} />
          </div>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>主力盘日本普通 TV 贡献了 67%</strong>
            <p>日本普通 TV 动画低于 6 分的作品从 112 部增至 463 部（+351 部），均分从 6.72 跌至 5.96；同期日本剧场版 / OVA / WEB 均分仍维持在 6.50。</p>
          </div>
          <div>
            <strong>里番几乎无增量，国产均分反微涨</strong>
            <p>NSFW（里番）十年间总数略减（272 → 253 部），低分仅增 14 部；国产动画虽翻倍，但均分从 6.01 微升至 6.11。</p>
          </div>
          <p className={c.transition}>体量翻倍却没拉低自身均分，下一张单独看看国产动画的变化。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
