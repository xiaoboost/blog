import { Bar, Chart, Group } from '@blog/mdx-chart';
import { ContentPage } from '../../components/content-page';
import { accentColor, secondaryColor } from '../constants';
import { community, formatNumber, opening } from '../data';

const title = '从 2011 年翻到 2024 年';
const { annual, books, people, catalog } = community;
const series = [
  { key: 'reviews', label: '书评', unit: '条', count: opening.reviews, color: accentColor },
  { key: 'people', label: '写书评的人', unit: '人', count: people, color: secondaryColor },
  { key: 'books', label: '有人评的书', unit: '本', count: books, color: '#7183a6' },
] as const;

function ActivityChart() {
  const width = 1720;
  const left = 226;
  const step = (width - left) / annual.length;
  const center = (index: number) => left + (index + 0.5) * step;

  return (
    <Chart width={width} height={634} role="img" aria-label="2011 至 2024 年逐年书评数、留评人数、被评书目数，2024 年只到 7 月 19 日">
      {series.map(({ key, label, unit, count, color }, row) => {
        const peak = Math.max(...annual.map(year => year[key]));
        return (
          <Group key={key} top={174 + row * 199}>
            <text y={-87} fontSize={33} fontWeight={600} fill="currentColor">{label}</text>
            <text y={-37} fontSize={30} fill="currentColor">{formatNumber(count)} {unit}</text>
            <line x1={left} x2={width} stroke="currentColor" strokeOpacity={0.22} />
            {annual.map((year, i) => {
              const value = year[key];
              const high = value === peak;
              const partial = i === annual.length - 1;
              const height = 123 * value / peak;
              return (
                <Group key={year.year} left={center(i)}>
                  <Bar x={-33} y={-height} width={66} height={height} rx={2}
                    fill={color} fillOpacity={partial ? 0.08 : high ? 1 : 0.44}
                    stroke={partial ? color : 'none'} strokeDasharray="6 4" strokeWidth={2} />
                  <text y={-height - 14} textAnchor="middle" fill={high ? color : 'currentColor'}
                    fontSize={high ? 26 : 22} fontWeight={high ? 700 : 400}>{formatNumber(value)}</text>
                </Group>
              );
            })}
          </Group>
        );
      })}
      {annual.map(({ year }, i) => (
        <text key={year} x={center(i)} y={618} textAnchor="middle" fill="currentColor" fontSize={25}>
          {year}{i === annual.length - 1 ? '*' : ''}
        </text>
      ))}
    </Chart>
  );
}

export function CommunityHistory() {
  return (
    <ContentPage label="第一节 · 这些年留下的书评" title={title}
      lead={<>
        2018 年的书评最多，光这一年就有 22 万多条。可论写书评的人数，排第一的却是 2021 年。<br />
        这十几年间，{formatNumber(people)} 位书友评过 {formatNumber(books)} 本书。这里头有多少人像员丘一样，一个人就评过上千本？
      </>}
      note={<>
        <p><a href="https://github.com/HeliumOctahelide/yousuu-database/releases/tag/sqlite">优书网备份</a>收录 {formatNumber(catalog)} 本书，原始书评 174 万条，去掉广告和空白记录后留存 {formatNumber(opening.reviews)} 条。</p>
        <p>深色标出各行最高值。左侧人数、书数按全期去重。* 2024 年统计到 7 月 19 日。</p>
      </>}>
      <ActivityChart />
    </ContentPage>
  );
}
