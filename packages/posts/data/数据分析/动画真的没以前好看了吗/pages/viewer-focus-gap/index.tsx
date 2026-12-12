import { AxisBottom, AxisLeft, Bar, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear, scalePoint } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from './data.json';

const { distribution, reasons, minPerGroup } = data;
const { tiers, works, smallerSpread } = distribution;
const first = tiers[0];
const last = tiers[tiers.length - 1];
const fun = reasons.find(r => r.label === '轻松趣味')!;

const extremes = [
  { key: 'high', label: '9〜10 分', color: accentColor },
  { key: 'low', label: '1〜2 分', color: warmColor },
] as const;
const groups = [
  { key: 'light', label: '轻度（<150 部）', color: warmColor },
  { key: 'medium', label: '中度（150〜499 部）', color: blueColor },
  { key: 'heavy', label: '重度（500+ 部）', color: accentColor },
] as const;

const width = 1120;
const height = 310;
const left = 72;
const top = 22;
const plotWidth = width - left - 22;
const tickLabel = { ...tickStyle, fontSize: 18 };
const pct = (v: number) => `${v.toFixed(1)}%`;

// The lines and the standard deviations use the same works in all six tiers.
const lineHeight = height - top - 76;
const xTier = scalePoint({ domain: tiers.map(r => r.label), range: [0, plotWidth], padding: 0.43 });
const yShare = scaleLinear({ domain: [0, 15], range: [lineHeight, 0] });
const shareTicks = [0, 3, 6, 9, 12, 15];

function ScoreDistribution() {
  const c = s2.classes;
  return (
    <figure className={c.panel}>
      <div className={c.panelHeader}>
        <h3>同一批新番，谁更常给出极端分数？</h3>
        <div className={c.legend}>
          {extremes.map(({ key, label, color }) => (
            <span key={key}>
              <Chart width={26} height={14} aria-hidden="true">
                <Line from={{ x: 0, y: 7 }} to={{ x: 26, y: 7 }} stroke={color} strokeWidth={3.5} />
                <Circle cx={13} cy={7} r={3.5} fill={color} />
              </Chart>
              {label}
            </span>
          ))}
        </div>
      </div>
      <Chart
        width={width}
        height={height}
        className={c.chart}
        role="img"
        aria-label={`${works} 部新番按阅片量分六档，9〜10 分占比从 ${pct(first.high)} 降至 ${pct(last.high)}，1〜2 分占比从 ${pct(first.low)} 降至 ${pct(last.low)}。各档平均评分标准差依次为 ${tiers.map(r => r.sd.toFixed(2)).join('、')}。`}
      >
        <Group left={left} top={top}>
          <GridRows scale={yShare} tickValues={shareTicks} width={plotWidth} stroke="currentColor" strokeOpacity={0.1} />
          <AxisLeft scale={yShare} tickValues={shareTicks} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickLabel, dx: -8, dy: '0.33em' }} />
          <AxisBottom top={lineHeight} scale={xTier} tickFormat={v => `${v} 部`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickLabel, dy: 4 }} />
          {extremes.map(({ key, color }) => (
            <LinePath key={key} data={tiers} x={r => xTier(r.label) ?? 0} y={r => yShare(r[key])} stroke={color} strokeWidth={3.5} />
          ))}
          {tiers.map(r => (
            <Group key={r.label} left={xTier(r.label)}>
              {extremes.map(({ key, color }) => {
                const above = (key === 'high') === (r.high >= r.low);
                return (
                  <Group key={key} top={yShare(r[key])}>
                    <Circle cx={0} cy={0} r={key === 'high' ? 5.5 : 4} fill={color} />
                    <text y={above ? -11 : 24} textAnchor="middle" className={`${c.svgValue} ${c.svgHalo}`} style={{ fill: color, fontSize: 18 }}>
                      {pct(r[key])}
                    </text>
                  </Group>
                );
              })}
              <text y={lineHeight + 60} textAnchor="middle" className={c.svgMuted} style={{ fontSize: 18 }}>
                {r.sd.toFixed(2)}
              </text>
            </Group>
          ))}
          <text x={-8} y={lineHeight + 60} textAnchor="end" className={c.svgMuted} style={{ fontSize: 18 }}>
            标准差
          </text>
        </Group>
      </Chart>
    </figure>
  );
}

// Each reason has its own matched set of works. Only 7–10 reviews praising that aspect count.
const barHeight = height - top - 46;
const xReason = scaleBand({ domain: reasons.map(r => r.label), range: [0, plotWidth], padding: 0.23 });
const xGroup = scaleBand({ domain: groups.map(g => g.key), range: [0, xReason.bandwidth()], paddingInner: 0.12 });
const yHigh = scaleLinear({ domain: [0, 25], range: [barHeight, 0] });
const highTicks = [0, 5, 10, 15, 20, 25];

function PraiseScores() {
  const c = s2.classes;
  return (
    <figure className={c.panel}>
      <div className={c.panelHeader}>
        <h3>7〜10 分的好评里，有多少给了 9〜10 分？</h3>
        <div className={c.legend} style={{ fontSize: 18, gap: 12 }}>
          {groups.map(({ key, label, color }) => (
            <span key={key}>
              <Chart width={14} height={12} aria-hidden="true">
                <Bar x={0} y={1} width={14} height={10} rx={2} fill={color} fillOpacity={0.88} />
              </Chart>
              {label}
            </span>
          ))}
        </div>
      </div>
      <Chart
        width={width}
        height={height}
        className={c.chart}
        role="img"
        aria-label={`按轻度、中度、重度阅片量分组，各类 7〜10 分好评中给 9〜10 分的比例。${reasons.map(r => `${r.label}（${r.works} 部）${groups.map(g => pct(r[g.key])).join('、')}`).join('。')}`}
      >
        <Group left={left} top={top}>
          <GridRows scale={yHigh} tickValues={highTicks} width={plotWidth} stroke="currentColor" strokeOpacity={0.1} />
          <AxisLeft scale={yHigh} tickValues={highTicks} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickLabel, dx: -8, dy: '0.33em' }} />
          {reasons.map(r => (
            <Group key={r.label} left={xReason(r.label)}>
              {groups.map(({ key, color }) => (
                <Group key={key} left={xGroup(key)}>
                  <Bar x={0} y={yHigh(r[key])} width={xGroup.bandwidth()} height={barHeight - yHigh(r[key])} rx={3} fill={color} fillOpacity={0.88} />
                  <text x={xGroup.bandwidth() / 2} y={yHigh(r[key]) - 9} textAnchor="middle" className={c.svgValue} style={{ fill: color, fontSize: 18 }}>
                    {pct(r[key])}
                  </text>
                </Group>
              ))}
              <text x={xReason.bandwidth() / 2} y={barHeight + 29} textAnchor="middle" className={c.svgLabel} style={{ fontSize: 19 }}>
                {r.label}（{r.works} 部）
              </text>
            </Group>
          ))}
        </Group>
      </Chart>
    </figure>
  );
}

export function ViewerFocusGap() {
  const c = s2.classes;
  return (
    <AnalysisPage
      eyebrow="同期的观众差异"
      title="同一部番，阅片量大的观众打分更集中，尤其少给 9〜10 分"
      description={`把 2020〜2026 年日本 TV 追番短评按采集时的累计阅片量分组。只看各组都有至少 ${minPerGroup} 条对应短评的动画，先逐部统计，再等权平均。`}
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <ScoreDistribution />
          <PraiseScores />
        </div>

        <aside className={c.insights}>
          <div>
            <strong>千部观众更常给 5〜7 分</strong>
            <p>
              看过不到 50 部的观众，给 5〜7 分的比例是 <strong>{pct(first.middle)}</strong>，看过上千部的则有 <span className={c.highlight}>{pct(last.middle)}</span>。逐部比较，{works} 部新番中有 <strong>{smallerSpread} 部（{pct(smallerSpread / works * 100)}）</strong>是千部组的评分标准差更小，也就是大家打的分更接近。
            </p>
          </div>
          <div>
            <strong>同样夸“轻松趣味”，给分也不一样</strong>
            <p>
              汇总近年的好评理由，“轻松趣味”在轻度和重度组里都占约 19%。再看三组各有至少 {minPerGroup} 条这类好评的 <strong>{fun.works} 部动画</strong>，轻度组有 <span className={c.highlightWarm}>{pct(fun.light)}</span> 的这类好评给了 9〜10 分，重度组只有 <span className={c.highlight}>{pct(fun.heavy)}</span>。
            </p>
          </div>
          <p className={c.transition}>夸的是同一点，喜欢的程度未必一样。先把分数放一放，短评之外，长评区这些年更热闹了吗？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
