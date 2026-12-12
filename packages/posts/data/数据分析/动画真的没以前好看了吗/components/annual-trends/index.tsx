import { AxisBottom, AxisLeft, Bar, Chart, GridRows, Group, scaleLinear } from '@blog/mdx-chart';
import annual from '../../pages/annual-data.json';
import { AnalysisPage } from '../analysis-page';
import { AnnualLine, last, LineLegend, type Series, tickStyle, yearTicks } from './lines';
import styles from './style.jss';

interface AnnualTrendsProps {
  eyebrow?: string;
  title: string;
  description: string;
  lines: [Series, Series];
  bars: Series[];
}

const width = 1720;
const left = 72;
const plotWidth = width - left - 28;
const years = annual.map(row => row.year);
const x = scaleLinear({ domain: [years[0] - 0.5, last.year + 0.5], range: [0, plotWidth] });
const barColors = ['#528e9a', '#a8b8c3'];
const yAxisLabels = { ...tickStyle, dx: -6, dy: '0.33em' };

function BarLegend({ series }: { series: Series[] }) {
  return (
    <div className={styles.classes.legend}>
      {series.map(({ label }, i) => (
        <span key={label}>
          <Chart width={44} height={18} aria-hidden="true">
            <Bar x={2} y={2} width={36} height={14} fill={barColors[i]} />
          </Chart>
          {label}
        </span>
      ))}
    </div>
  );
}

function ScoreChart({ lines }: Pick<AnnualTrendsProps, 'lines'>) {
  const height = 355;
  const y = scaleLinear({ domain: [5, 7.5], range: [height - 20, 16] });
  const ticks = [5, 5.5, 6, 6.5, 7, 7.5];
  return (
    <Chart width={width} height={height} className={styles.classes.chart} role="img" aria-label={lines.map(s => s.label).join('与') + '的年度趋势，满分 10 分'}>
      <Group left={left}>
        <GridRows scale={y} tickValues={ticks} width={plotWidth} stroke="currentColor" strokeOpacity={0.12} />
        <AxisLeft scale={y} tickValues={ticks} hideAxisLine hideTicks tickLength={0} tickLabelProps={yAxisLabels} />
        {lines.map(({ label, value }, i) => (
          <AnnualLine key={label} index={i} x={x} y={row => y(value(row))} />
        ))}
      </Group>
    </Chart>
  );
}

function CountChart({ bars }: Pick<AnnualTrendsProps, 'bars'>) {
  const height = 250;
  const plotHeight = height - 54;
  const maxTotal = Math.max(...annual.map(row => bars.reduce((sum, s) => sum + s.value(row), 0)));
  const y = scaleLinear({ domain: [0, maxTotal], range: [plotHeight, 12], nice: true });
  const barWidth = (x(years[1]) - x(years[0])) * 0.72;
  return (
    <Chart width={width} height={height} className={styles.classes.chart} role="img" aria-label={'按发行年份统计部数：' + bars.map(s => s.label).join('、')}>
      <Group left={left}>
        <GridRows scale={y} width={plotWidth} numTicks={4} stroke="currentColor" strokeOpacity={0.12} />
        <AxisLeft scale={y} numTicks={4} hideAxisLine hideTicks tickLength={0} tickLabelProps={yAxisLabels} />
        {annual.map(row => {
          let total = 0;
          return (
            <Group key={row.year} left={x(row.year) - barWidth / 2}>
              <title>{`${row.year} 年，${bars.map(s => `${s.label} ${s.value(row)} 部`).join('，')}`}</title>
              {bars.map(({ label, value }, i) => {
                const baseline = y(total);
                total += value(row);
                return <Bar key={label} y={y(total)} width={barWidth} height={baseline - y(total)} fill={barColors[i]} />;
              })}
            </Group>
          );
        })}
        <AxisBottom scale={x} top={plotHeight + 7} tickValues={yearTicks} tickFormat={v => String(v)} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, dy: 3 }} />
      </Group>
    </Chart>
  );
}

export function AnnualTrends({ eyebrow, title, description, lines, bars }: AnnualTrendsProps) {
  return (
    <AnalysisPage eyebrow={eyebrow} title={title} description={description} note="按发行年份分组，每部作品等权。">
      <LineLegend series={lines} />
      <ScoreChart lines={lines} />
      <BarLegend series={bars} />
      <CountChart bars={bars} />
    </AnalysisPage>
  );
}
