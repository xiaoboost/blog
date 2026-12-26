import { ContentPage } from '../../components/content-page';
import { accentColor as ochre, secondaryColor as jade } from '../constants';
import { c, passage, Quote } from './common';
import data from './era-a25.json';

const label = '第四节 · 书评里的变化';
const { p49, p50, quotes } = data;
const periods = ['2015–17', '2018–20', '2021–24'];

function BoredomChart() {
  // 每年只看本人明说已经弃读的一二星书评，两类可以重叠。统计提及率，不推断唯一原因。
  // 原低分书评按全期的星级、字数分布调整权重后，再以其中的弃书书评为分母。
  const { years, quit } = p49;
  const x = (i: number) => 82 + i * 108;
  const y = (v: number) => 408 - v * (360 / 70);
  const series = [
    { name: '踩了雷，实在受不了', vals: quit.hit, color: jade },
    { name: '看着没劲，没兴趣往下读', vals: quit.dull, color: ochre },
  ];
  return (
    <div className={c.boredomChart}>
      <div className={c.legend}>
        {series.map(s => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}
      </div>
      <svg viewBox="0 0 1100 474" role="img" aria-label={series.map(s =>
        s.name + '，' + years.map((year, i) => year + ' 年 ' + s.vals[i].toFixed(1) + '%').join('、')
      ).join('。')}>
        {[0, 10, 20, 30, 40, 50, 60, 70].map(n => (
          <g key={n}>
            <text x="48" y={y(n) + 8} textAnchor="end" opacity=".62">{n}%</text>
            <line x1="62" x2="1076" y1={y(n)} y2={y(n)} stroke="currentColor" opacity=".15" />
          </g>
        ))}
        {years.map((year, i) => <text key={year} x={x(i)} y="455" textAnchor="middle">{year}</text>)}
        {series.map(s => (
          <g key={s.name} fill={s.color}>
            <polyline points={s.vals.map((n, j) => [x(j), y(n)].join(',')).join(' ')}
              fill="none" stroke={s.color} strokeWidth="4" />
            {s.vals.map((n, j) => (
              <g key={j}>
                <circle cx={x(j)} cy={y(n)} r="6" />
                <text x={x(j)} y={y(n) - 17} textAnchor="middle" fontWeight="600">
                  {n.toFixed(1)}%
                </text>
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function BoredomShift() {
  return (
    <ContentPage
      label={label}
      title="提到踩雷的少了，嫌无聊的多了"
      lead={`2015 年到 2024 年 7 月，抽到的一二星书评里有 ${p49.quit.n.toLocaleString('zh-CN')} 条提到自己弃了书。`}
      closing={<p>这两页看的都是差评里的变化。把好评也加进来，这十来年里，大家更常夸什么、又更常抱怨什么呢？</p>}
    >
      <div className={c.boredom} id="reading-boredom">
        <BoredomChart />
        <div className={c.quitExamples}>
          <div className={c.bookPassage}>
            <h3>《{quotes.quitAfterHit.title}》</h3>
            <Quote review={quotes.quitAfterHit} size={31} />
          </div>
          <div className={c.bookPassage}>
            <h3>《{quotes.noMine2.title}》</h3>
            <Quote review={quotes.noMine2} size={31}>
              {passage(quotes.noMine2, '', '看着很无聊，')}<br />{passage(quotes.noMine2, '对我来说')}
            </Quote>
          </div>
        </div>
      </div>
    </ContentPage>
  );
}

const relationships = p50.topics.find(row => row.name === '互动与感情发展（夸）')!;
const allRows = new Map([...p50.topics, ...p50.feelings].map(row => [row.name, row.all]));
const praise = [
  ['设定与创意（夸）', '夸设定和创意'],
  ['互动与感情发展（夸）', '夸人物互动和感情戏'],
  ['日常描写（夸）', '夸日常写得好'],
  ['角色自主性（夸）', '夸角色有主见'],
  ['有趣（高分）', '觉得有趣'],
  ['热血（高分）', '读得热血沸腾'],
];
const criticism = [
  ['价值判断（批）', '不认同书里的三观'],
  ['人设一致性（批）', '嫌角色前后不一'],
  ['考据（批）', '挑出考据上的毛病'],
  ['角色自主性（批）', '嫌角色没主见'],
  ['尴尬（低分）', '读着尴尬'],
  ['憋屈（低分）', '读着憋屈'],
];

function PeriodTable({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <table className={c.periodTable}>
      <caption>{title}</caption>
      <thead>
        <tr>
          <th scope="col">书评里提到的事</th>
          {periods.map(p => <th key={p} scope="col">{p}</th>)}
          <th scope="col">首尾相差（百分点）</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([key, name]) => {
          const rates = allRows.get(key)!;
          const diff = rates[2] - rates[0];
          const gain = diff >= 0;
          // 两张表都以首尾两期相差的百分点画条形，每侧 2.2 个百分点。
          return (
            <tr key={key}>
              <th scope="row">{name}</th>
              {rates.map((n, i) => <td key={i}>{n.toFixed(2)}%</td>)}
              <td>
                <div className={c.delta} style={{ color: gain ? jade : ochre }}>
                  <span><i style={{ width: Math.abs(diff) / 4.4 * 100 + '%', [gain ? 'left' : 'right']: '50%' }} /></span>
                  <b>{gain ? '+' : '−'}{Math.abs(diff).toFixed(2)}</b>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function TasteShift() {
  return (
    <ContentPage
      label={label}
      title="这十年来，大家更常夸什么，又更常抱怨什么？"
      lead="我把 2015 年到 2024 年 7 月的书评分成三个时期。为了方便比较，各时期的星级和字数分布都调成了一样。"
      closing={(
        <p>
          四五星里，夸人物互动和感情戏的比例从 {relationships.all[0].toFixed(2)}% 升到了 {relationships.all[2].toFixed(2)}%，嫌角色没主见、前后不一的也明显多了起来。<br />
          看完了全站的口味图景，该回到员丘身上了——如果把他的书评也照前面那十个方面拆开呢？
        </p>
      )}
    >
      <div className={c.periods} id="reading-taste-shift">
        <PeriodTable title="四星、五星书评" rows={praise} />
        <PeriodTable title="一星、二星书评" rows={criticism} />
      </div>
    </ContentPage>
  );
}
