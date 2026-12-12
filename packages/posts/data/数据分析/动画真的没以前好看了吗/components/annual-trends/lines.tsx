import { Chart, Circle, Group, Line, LinePath } from '@blog/mdx-chart';
import annual from '../../pages/annual-data.json';
import styles from './style.jss';

export type AnnualRow = (typeof annual)[number];

export interface Series {
  label: string;
  value: (row: AnnualRow) => number;
}

export const lineColors = ['#318b84', '#bb704e', '#587eae'];
export const last = annual[annual.length - 1];
const completed = annual.slice(0, -1);
export const yearTicks = annual.map(row => row.year)
  .filter(year => year % 5 === 0 && year < last.year - 1).concat(last.year);
export const tickStyle = { fill: 'currentColor', fontSize: 23, fontFamily: 'inherit', opacity: 0.75 };

export function LineLegend({ series }: { series: Series[] }) {
  return (
    <div className={styles.classes.legend}>
      {series.map(({ label }, i) => (
        <span key={label}>
          <Chart width={44} height={18} aria-hidden="true">
            <Line from={{ x: 0, y: 9 }} to={{ x: 44, y: 9 }} stroke={lineColors[i]} strokeWidth={4} strokeDasharray={i === 1 ? '10 6' : undefined} />
          </Chart>
          {label}
        </span>
      ))}
    </div>
  );
}

interface AnnualLineProps {
  index: number;
  x: (year: number) => number;
  y: (row: AnnualRow) => number;
}

export function AnnualLine({ index, x, y }: AnnualLineProps) {
  const yearX = (row: AnnualRow) => x(row.year);
  return (
    <Group>
      <LinePath data={completed} x={yearX} y={y} stroke={lineColors[index]} strokeWidth={4} strokeDasharray={index === 1 ? '10 6' : undefined} />
      <LinePath data={annual.slice(-2)} x={yearX} y={y} stroke={lineColors[index]} strokeWidth={4} strokeDasharray="3 6" />
      <Circle cx={x(last.year)} cy={y(last)} r={6} fill={lineColors[index]} />
    </Group>
  );
}
