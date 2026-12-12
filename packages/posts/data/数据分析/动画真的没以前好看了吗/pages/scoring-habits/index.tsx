import { AxisBottom, AxisLeft, Bar, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { Table, type TableColumn } from '@blog/mdx-slide';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section3-data.json';

const rt = data.scoringHabits.realtimeDrop;
const cool = data.scoringHabits.cooling;
const scaleRows = data.scoringHabits.scaleUsage;

type ScaleRow = (typeof scaleRows)[number];

// Top chart: Real-time doneMean vs droppedMean (2010-2025)
const w1 = 1120;
const h1 = 325;
const m1 = { top: 24, right: 36, bottom: 42, left: 62 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const xYr = scaleBand({ domain: rt.map(r => r.year), range: [0, pw1], padding: 0.14 });
const ySc = scaleLinear({ domain: [3.6, 8.2], range: [ph1, 0] });

// Bottom-left chart: 3-year cooling delta (late - early)
const w2 = 540;
const h2 = 245;
const m2 = { top: 18, right: 16, bottom: 42, left: 60 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const xCool = scaleBand({ domain: cool.map(r => r.period), range: [0, pw2], padding: 0.36 });
const yCool = scaleLinear({ domain: [-0.45, 0], range: [ph2, 0] });
const shortPeriod: Record<string, string> = {
  '2008〜2011': '08〜11',
  '2012〜2015': '12〜15',
  '2016〜2019': '16〜19',
  '2020〜2022': '20〜22',
};

const scaleCols: TableColumn<ScaleRow>[] = [
  { key: 'era', heading: '注册世代', rowHeader: true, render: r => r.label },
  {
    key: 'ever12',
    heading: '打过 1〜2 分',
    render: r => r.era === '20-26' ? <span className={s2.classes.highlightWarm}>{r.ever12Pct.toFixed(1)}%</span> : `${r.ever12Pct.toFixed(1)}%`,
  },
  { key: 'sh12', heading: '1〜2 分占比', render: r => `${r.share12Pct.toFixed(2)}%` },
  { key: 'sd', heading: '个人标准差', render: r => r.meanSD.toFixed(2) },
];

export function ScoringHabits() {
  const c = s2.classes;
  const r2012 = rt.find(r => r.year === 2012)!;
  const r2025 = rt.find(r => r.year === 2025)!;

  return (
    <AnalysisPage
      eyebrow="打分习惯"
      title="近年标记为弃番的短评，均分更低了"
      description="按观看状态比较日本 TV 播出前后的带分短评，再看同部作品的早晚评价，以及不同注册世代使用低分的情况。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>播出前后标记「看完」与「弃番」的短评均分</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={28} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 28, y: 7 }} stroke={blueColor} strokeWidth={3.5} />
                    <Circle cx={14} cy={7} r={3.5} fill={blueColor} />
                  </Chart>
                  看完
                </span>
                <span>
                  <Chart width={28} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 28, y: 7 }} stroke={warmColor} strokeWidth={3.5} />
                    <Circle cx={14} cy={7} r={3.5} fill={warmColor} />
                  </Chart>
                  弃番
                </span>
              </div>
            </div>
            <Chart
              width={w1}
              height={h1}
              className={c.chart}
              role="img"
              aria-label="2010至2025年日本普通TV当季实时看完与弃番均分折线图，弃番均分从2012年的5.09降至2025年的4.05"
            >
              <Group left={m1.left} top={m1.top}>
                <GridRows scale={ySc} tickValues={[4, 5, 6, 7, 8]} width={pw1} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={ySc} tickValues={[4, 5, 6, 7, 8]} tickFormat={v => Number(v).toFixed(0)} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={xYr} tickValues={[2010, 2013, 2016, 2019, 2022, 2025]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 19, dy: 4 }} />

                <LinePath data={rt} x={r => (xYr(r.year) ?? 0) + xYr.bandwidth() / 2} y={r => ySc(r.doneMean)} stroke={blueColor} strokeWidth={3.5} />
                <LinePath data={rt} x={r => (xYr(r.year) ?? 0) + xYr.bandwidth() / 2} y={r => ySc(r.droppedMean)} stroke={warmColor} strokeWidth={3.5} />

                {rt.map((r) => {
                  const cx = (xYr(r.year) ?? 0) + xYr.bandwidth() / 2;
                  return (
                    <Group key={r.year}>
                      <Circle cx={cx} cy={ySc(r.doneMean)} r={3.5} fill={blueColor} />
                      <Circle cx={cx} cy={ySc(r.droppedMean)} r={3.5} fill={warmColor} />
                    </Group>
                  );
                })}

                {[rt[0], r2012, r2025].map((r) => {
                  const cx = (xYr(r.year) ?? 0) + xYr.bandwidth() / 2;
                  return (
                    <Group key={`lbl-${r.year}`}>
                      {r.year !== 2012 && (
                        <text x={cx} y={ySc(r.doneMean) - 12} textAnchor={r.year === 2025 ? 'end' : 'middle'} className={`${c.svgMuted} ${c.svgHalo}`} style={{ fill: blueColor, fontWeight: 600 }}>
                          {r.doneMean.toFixed(2)}
                        </text>
                      )}
                      {r.year !== 2010 && (
                        <text x={cx} y={ySc(r.droppedMean) + (r.year === 2025 ? -13 : 24)} textAnchor={r.year === 2025 ? 'end' : 'middle'} className={`${c.svgMuted} ${c.svgHalo}`} style={{ fill: warmColor, fontWeight: 600 }}>
                          {r.droppedMean.toFixed(2)}
                        </text>
                      )}
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 50fr) minmax(0, 56fr)', columnGap: 34, alignItems: 'stretch', flex: 1, minHeight: 0 }}>
            <figure className={c.panel}>
              <div className={c.panelHeader}>
                <h3>同部作品的早晚短评均分差</h3>
              </div>
              <Chart
                width={w2}
                height={h2}
                className={c.chart}
                role="img"
                aria-label="同一部日本TV在放送3年后相对放送当年的均分变化，从2008至2011年的负0.38缩小至2020至2022年的负0.05"
              >
                <Group left={m2.left} top={m2.top}>
                  <GridRows scale={yCool} tickValues={[0, -0.2, -0.4]} width={pw2} stroke="currentColor" strokeOpacity={0.1} />
                  <Line from={{ x: 0, y: yCool(0) }} to={{ x: pw2, y: yCool(0) }} stroke="currentColor" strokeOpacity={0.35} />
                  <AxisLeft scale={yCool} tickValues={[0, -0.2, -0.4]} tickFormat={v => Number(v) === 0 ? '0' : Number(v).toFixed(1).replace('-', '−')} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                  <AxisBottom top={ph2} scale={xCool} tickFormat={v => shortPeriod[String(v)] ?? String(v)} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />
                  {cool.map((r, i) => {
                    const bx = xCool(r.period) ?? 0;
                    const y0 = yCool(0);
                    const y1 = yCool(r.delta);
                    return (
                      <Group key={r.period}>
                        <Bar x={bx} y={y0} width={xCool.bandwidth()} height={y1 - y0} fill={i === 0 ? blueColor : i === 3 ? accentColor : blueColor} fillOpacity={i === 3 ? 0.9 : 0.72 - i * 0.12} rx={3} />
                        <text x={bx + xCool.bandwidth() / 2} y={y1 + 20} textAnchor="middle" className={c.svgValue} style={{ fontSize: 18, fill: i === 3 ? accentColor : undefined }}>
                          {r.delta.toFixed(2).replace('-', '−')}
                        </text>
                      </Group>
                    );
                  })}
                </Group>
              </Chart>
            </figure>

            <figure className={c.panel}>
              <div className={c.panelHeader}>
                <h3>各代用户如何打低分（带分短评 ≥20 条）</h3>
              </div>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                <Table className={c.compactTable} aria-label="三代活跃用户打过1至2分的比例与个人评分标准差" rows={scaleRows} rowKey={r => r.era} columns={scaleCols} />
              </div>
            </figure>
          </div>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>弃番短评的占比接近，均分下移</strong>
            <p>
              2012 年，带分追番短评中有 6.3% 标记为弃番，均分为 <strong>5.09</strong>。2025 年这个比例是 6.0%，均分降到 <span className={c.highlightWarm}>4.05</span>。
            </p>
          </div>
          <div>
            <strong>早晚评价的分差缩小</strong>
            <p>
              2008〜2011 年首播的作品，至少 3 年后的短评比首播年及以前的短评平均低 0.38 分。2020〜2022 年首播的作品，两批短评只差 0.05 分。右表另按注册世代统计曾给过极低分的用户比例。
            </p>
          </div>
          <p className={c.transition}>除了打分习惯，追番的关注度分布也在变化吗？热门和冷门作品收到的评分，分布一样吗？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
