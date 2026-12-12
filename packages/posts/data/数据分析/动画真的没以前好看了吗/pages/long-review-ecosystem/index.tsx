import { AxisBottom, AxisLeft, AxisRight, Bar, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import { annual, earlyHigh, earlyLow, firstYear, lastYear, matchRates, matchWindowDays, periods, recentHigh, recentLow } from './stats';

const width = 1120;
const height = 310;
const left = 72;
const top = 24;
const plotHeight = height - top - 42;
const tickLabel = { ...tickStyle, fontSize: 18 };

const annualWidth = width - left - 76;
const xYear = scaleBand({ domain: annual.map(r => r.year), range: [0, annualWidth], padding: 0.24 });
const yCount = scaleLinear({ domain: [0, 6000], range: [plotHeight, 0] });
const yZero = scaleLinear({ domain: [0, 60], range: [plotHeight, 0] });
const countTicks = [0, 1500, 3000, 4500, 6000];
const yearCenter = (year: number) => (xYear(year) ?? 0) + xYear.bandwidth() / 2;
const firstPct = `${firstYear.zeroReplyPct.toFixed(1)}%`;
const lastPct = `${lastYear.zeroReplyPct.toFixed(1)}%`;
const lastCount = lastYear.count.toLocaleString('zh-CN');

function AnnualReviews() {
  const c = s2.classes;
  return (
    <figure className={c.panel}>
      <div className={c.panelHeader}>
        <h3>每年有多少篇长评，又有多少没人回？</h3>
        <div className={c.legend}>
          <span>
            <Chart width={16} height={14} aria-hidden="true">
              <Bar x={1} y={2} width={14} height={10} rx={2} fill={blueColor} fillOpacity={0.55} />
            </Chart>
            新增长评（左轴）
          </span>
          <span>
            <Chart width={22} height={14} aria-hidden="true">
              <Line from={{ x: 0, y: 7 }} to={{ x: 22, y: 7 }} stroke={warmColor} strokeWidth={3.5} />
              <Circle cx={11} cy={7} r={3.5} fill={warmColor} />
            </Chart>
            零回复占比（右轴）
          </span>
        </div>
      </div>
      <Chart
        width={width}
        height={height}
        className={c.chart}
        role="img"
        aria-label={`按文章去重，${firstYear.year} 年至 ${lastYear.year} 年，年新增长评从 ${firstYear.count} 篇增至 ${lastCount} 篇，截至采集时零回复的占比从 ${firstPct} 升至 ${lastPct}。`}
      >
        <Group left={left} top={top}>
          <GridRows scale={yCount} tickValues={countTicks} width={annualWidth} stroke="currentColor" strokeOpacity={0.1} />
          <AxisLeft scale={yCount} tickValues={countTicks} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickLabel, dx: -8, dy: '0.33em' }} />
          <AxisRight left={annualWidth} scale={yZero} tickValues={[0, 15, 30, 45, 60]} tickFormat={v => `${v}%`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickLabel, dx: 8, dy: '0.33em', fill: warmColor }} />
          <AxisBottom top={plotHeight} scale={xYear} tickValues={[2010, 2013, 2016, 2019, 2022, 2025]} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickLabel, dy: 4 }} />
          {annual.map(r => (
            <Bar key={r.year} x={xYear(r.year)} y={yCount(r.count)} width={xYear.bandwidth()} height={plotHeight - yCount(r.count)} fill={blueColor} fillOpacity={0.48} rx={2} />
          ))}
          <LinePath data={annual} x={r => yearCenter(r.year)} y={r => yZero(r.zeroReplyPct)} stroke={warmColor} strokeWidth={3.5} />
          {annual.map(r => (
            <Circle key={r.year} cx={yearCenter(r.year)} cy={yZero(r.zeroReplyPct)} r={3.8} fill={warmColor} />
          ))}
          <text x={yearCenter(firstYear.year)} y={yZero(firstYear.zeroReplyPct) - 15} textAnchor="middle" className={`${c.svgValue} ${c.svgHalo}`} style={{ fill: warmColor, fontSize: 18 }}>
            {firstPct}
          </text>
          <text x={yearCenter(lastYear.year) - 12} y={yZero(lastYear.zeroReplyPct) - 4} textAnchor="end" className={`${c.svgValue} ${c.svgHalo}`} style={{ fill: warmColor, fontSize: 18 }}>
            {lastPct}
          </text>
          <text x={yearCenter(lastYear.year)} y={yCount(lastYear.count) - 10} textAnchor="middle" className={c.svgValue} style={{ fill: blueColor, fontSize: 18 }}>
            {lastCount} 篇
          </text>
        </Group>
      </Chart>
    </figure>
  );
}

const matchWidth = width - left - 22;
const periodColors = [blueColor, accentColor, warmColor];
const xBand = scaleBand({ domain: matchRates.map(r => r.label), range: [0, matchWidth], padding: 0.23 });
const xPeriod = scaleBand({ domain: periods, range: [0, xBand.bandwidth()], paddingInner: 0.12 });
const yRate = scaleLinear({ domain: [0, 65], range: [plotHeight, 0] });
const rateTicks = [0, 15, 30, 45, 60];

function MatchedReviews() {
  const c = s2.classes;
  return (
    <figure className={c.panel}>
      <div className={c.panelHeader}>
        <h3>每万条带分短评，有多少条能匹配到长评？</h3>
        <div className={c.legend} style={{ fontSize: 18 }}>
          {periods.map((period, i) => (
            <span key={period}>
              <Chart width={14} height={12} aria-hidden="true">
                <Bar x={0} y={1} width={14} height={10} rx={2} fill={periodColors[i]} fillOpacity={0.88} />
              </Chart>
              {period}
            </span>
          ))}
        </div>
      </div>
      <Chart
        width={width}
        height={height}
        className={c.chart}
        role="img"
        aria-label={`按短评更新时间分为 ${periods.join('、')} 三期，每万条短评中能匹配到长评的条数。${matchRates.map(r => `${r.label}分别为 ${r.perTenThousand.map(v => v.toFixed(1)).join('、')} 条`).join('。')}`}
      >
        <Group left={left} top={top}>
          <GridRows scale={yRate} tickValues={rateTicks} width={matchWidth} stroke="currentColor" strokeOpacity={0.1} />
          <AxisLeft scale={yRate} tickValues={rateTicks} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickLabel, dx: -8, dy: '0.33em' }} />
          <AxisBottom top={plotHeight} scale={xBand} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickLabel, dy: 4 }} />
          {matchRates.map(r => (
            <Group key={r.label} left={xBand(r.label)}>
              {r.perTenThousand.map((value, i) => (
                <Group key={periods[i]} left={xPeriod(periods[i])}>
                  <Bar x={0} y={yRate(value)} width={xPeriod.bandwidth()} height={plotHeight - yRate(value)} rx={3} fill={periodColors[i]} fillOpacity={0.88} />
                  <text x={xPeriod.bandwidth() / 2} y={yRate(value) - 9} textAnchor="middle" className={c.svgValue} style={{ fill: periodColors[i], fontSize: 18 }}>
                    {value.toFixed(1)}
                  </text>
                </Group>
              ))}
            </Group>
          ))}
        </Group>
      </Chart>
    </figure>
  );
}

export function LongReviewEcosystem() {
  const c = s2.classes;
  return (
    <AnalysisPage
      eyebrow="长评侧写"
      title={`长评从一年 ${firstYear.count} 篇写到 ${lastCount} 篇，近一半没人回`}
      description={`上图同一篇长评只算一次。下图按短评更新年份分组，同一作者在前后 ${matchWindowDays} 天内为同一部动画单独写过长评，就算匹配。`}
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <AnnualReviews />
          <MatchedReviews />
        </div>

        <aside className={c.insights}>
          <div>
            <strong>长评越写越多，回复却没跟上</strong>
            <p>
              {firstYear.year} 年的长评里，只有 <strong>{firstPct}</strong> 没人回，{lastYear.year} 年却有 <span className={c.highlightWarm}>{lastPct}</span>。篇均回复也从 {firstYear.avgReplies} 条降到 {lastYear.avgReplies} 条。不过，回复数只统计到采集当天，越新的文章，积累回复的时间也越短。
            </p>
          </div>
          <div>
            <strong>喜欢值得写一篇，讨厌也值得写一篇</strong>
            <p>
              每万条 9〜10 分短评里，能匹配到长评的从早年的 <strong>{earlyHigh} 条</strong>增至近年的 <strong>{recentHigh} 条</strong>。1〜4 分组涨得更快，从 <strong>{earlyLow} 条</strong>增至 <span className={c.highlightWarm}>{recentLow} 条</span>，是早年的近 3 倍。倒是 <span style={{ whiteSpace: 'nowrap' }}>5〜6 分组</span>，三个时期的匹配率都最低。
            </p>
          </div>
          <p className={c.transition}>再回到短评。要是说的都是差不多的话，今天的观众还会给出和早年一样的分数吗？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
