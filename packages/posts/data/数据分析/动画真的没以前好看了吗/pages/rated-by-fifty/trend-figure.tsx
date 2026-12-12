import { AxisBottom, AxisLeft, Chart, Circle, curveMonotoneX, GridRows, Group, Line, LinePath, scaleLinear } from '@blog/mdx-chart';
import type { ReactNode } from 'react';
import { type AnnualRow, last, tickStyle, yearTicks } from '../../components/annual-trends/lines';
import annual from '../annual-data.json';
import styles from './style.jss';

type Metric = 'rated50' | 'mean50';

interface TrendFigureProps {
  title: string;
  metric: Metric;
  color: string;
  ticks: number[];
  annotations: { row: AnnualRow; label: string; detail?: string; dx: number; dy: number }[];
  children: ReactNode;
}

const width = 1120;
const height = 356;
const margin = { top: 30, right: 39, bottom: 46, left: 72 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;
const x = scaleLinear({ domain: [annual[0].year, last.year], range: [0, plotWidth] });
const annualLineWidth = 4;
const trendStroke = { stroke: 'currentColor', strokeWidth: 2.3, strokeDasharray: '8 7', strokeOpacity: 0.62 };
const windowYears = 5;
const movingScores = annual.slice(windowYears - 1).map((row, i) => {
  const window = annual.slice(i, i + windowYears);
  return { year: row.year, score: window.reduce((sum, year) => sum + year.mean50, 0) / windowYears };
});

export function TrendFigure({ title, metric, color, ticks, annotations, children }: TrendFigureProps) {
  const c = styles.classes;
  const isScore = metric === 'mean50';
  const y = scaleLinear({ domain: [ticks[0], ticks[ticks.length - 1]], range: [plotHeight, 0] });
  const rowX = (row: AnnualRow) => x(row.year);
  const rowY = (row: AnnualRow) => y(row[metric]);
  const valueLabel = (row: AnnualRow) => metric === 'rated50' ? `${row.rated50} 部` : `${row.mean50.toFixed(2)} 分`;

  return (
    <figure className={c.figure}>
      <div className={c.figureHeader}>
        <h3>{title}</h3>
        {isScore && (
          <div className={c.legend}>
            <span>
              <Chart width={42} height={14} aria-hidden="true">
                <Line from={{ x: 0, y: 7 }} to={{ x: 42, y: 7 }} stroke={color} strokeWidth={annualLineWidth} />
                <Circle cx={21} cy={7} r={3.5} fill={color} />
              </Chart>
              年度均分
            </span>
            <span>
              <Chart width={42} height={14} aria-hidden="true">
                <Line from={{ x: 0, y: 7 }} to={{ x: 42, y: 7 }} {...trendStroke} />
              </Chart>
              5 年移动平均
            </span>
            <span>
              <Chart width={16} height={14} aria-hidden="true">
                <Circle cx={8} cy={7} r={4.5} stroke={color} className={c.provisional} />
              </Chart>
              {last.year} 年（未完整）
            </span>
          </div>
        )}
      </div>
      <Chart width={width} height={height} className={c.chart} style={{ height: '100%' }} role="img"
        aria-label={`${title}。${isScore ? `实线和圆点为年度均分，${last.year} 年未完整以空心点标记，细虚线为当年和前四年年度均分的平均值。` : ''}${annotations.map(({ row, label, detail = '' }) => `${row.year} 年${label} ${valueLabel(row)}${detail}`).join('，')}。`}
      >
        <Group left={margin.left} top={margin.top}>
          <GridRows scale={y} tickValues={ticks} width={plotWidth} stroke="currentColor" strokeOpacity={0.11} />
          <AxisLeft scale={y} tickValues={ticks} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, dx: -10, dy: '0.33em' }} />
          <AxisBottom top={plotHeight + 5} scale={x} tickValues={yearTicks} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, dy: 4 }} />
          {isScore && <LinePath data={movingScores} x={row => x(row.year)} y={row => y(row.score)} curve={curveMonotoneX} {...trendStroke} />}
          <LinePath data={annual} x={rowX} y={rowY} curve={curveMonotoneX} stroke={color} strokeWidth={annualLineWidth} />
          {annual.map(row => {
            const provisional = isScore && row.year === last.year;
            return <Circle key={row.year} cx={rowX(row)} cy={rowY(row)} r={provisional ? 5 : 3.5}
              fill={color} stroke={provisional ? color : undefined} className={provisional ? c.provisional : undefined} />;
          })}
          {annotations.map(({ row, label, detail, dx, dy }) => (
            <Group key={row.year} left={rowX(row)} top={rowY(row)}>
              <Line from={{ x: 0, y: 0 }} to={{ x: dx, y: dy }} stroke={color} strokeWidth={2} />
              <Circle r={6} fill={color} className={c.point} />
              <text x={dx + Math.sign(dx) * 8} y={dy} dy="0.32em" textAnchor={dx > 0 ? 'start' : 'end'} className={c.annotation}>
                {row.year} 年 · {label} {valueLabel(row)}{detail}
              </text>
            </Group>
          ))}
          {annual.map((row, i) => {
            const moving = isScore && movingScores[i - windowYears + 1];
            return (
              <rect key={row.year} x={x(row.year - 0.5)} width={x(row.year + 1) - rowX(row)} height={plotHeight} fill="transparent">
                <title>{`${row.year} 年，${title} ${valueLabel(row)}${moving ? `，5 年移动平均 ${moving.score.toFixed(2)} 分` : ''}`}</title>
              </rect>
            );
          })}
        </Group>
      </Chart>
      <figcaption>{children}</figcaption>
    </figure>
  );
}
