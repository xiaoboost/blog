import { Bar, Chart, Group } from '@blog/mdx-chart';
import { accentColor } from '../../pages/constants';
import { formatNumber, total } from '../../pages/data';

interface RatingBarsProps {
  stars: number[];
  label: string;
  color?: string;
}

export function RatingBars({ stars, label, color = accentColor }: RatingBarsProps) {
  const count = total(stars);
  const description = stars.map((n, i) => `${i + 1} 星 ${formatNumber(n)} 条`).join('，');
  return (
    <Chart width={800} height={380} role="img" aria-label={`${label}，${description}`}>
      {stars.map((n, i) => (
        <Group key={i} top={i * 76 + 38}>
          <text y={10} fontSize={29} fill="currentColor">{i + 1} 星</text>
          <Bar x={86} y={-14} width={580} height={28} rx={3} fill="currentColor" opacity={0.08} />
          <Bar x={86} y={-14} width={580 * n / count} height={28} rx={3} fill={color} />
          <text x={798} y={10} fontSize={29} textAnchor="end" fill="currentColor">{formatNumber(n)} 条</text>
        </Group>
      ))}
    </Chart>
  );
}
