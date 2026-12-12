import { Bar, Chart, Group, Line } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import data from '../reevaluation-cases.json';
import styles from './style.jss';

type Work = (typeof data.old)[number];
const bands = ['1〜4 分', '5〜6 分', '7〜8 分', '9〜10 分'];
const labels: Record<number, string> = { 804: '高达 0083', 302189: '86 —不存在的战区—' };
const observations: Record<number, string> = {
  3774: '两位观众都记住了毕业那几集。',
  804: '两期都有人嫌感情线生硬。',
  302189: '同样写队友的生死，有人记不住名字，有人被菲多的回忆打动。',
  296109: '第一年就有人不喜欢这样的和解。',
};

export function ReviewQuote({ quote, color }: { quote: Work['quotes'][number]; color: string }) {
  return (
    <blockquote className={styles.classes.quote} style={{ borderLeftColor: color }}>
      <cite>{quote.date.slice(0, 4)} 年 · {quote.rate} 分</cite>
      「{quote.text}」
    </blockquote>
  );
}

function WorkCard({ work, recent }: { work: Work; recent: boolean }) {
  const c = styles.classes;
  const [first, last] = work.periods;
  const delta = last.mean - first.mean;
  const color = delta > 0 ? accentColor : warmColor;
  const label = labels[work.id] ?? work.name;
  const focusBand = delta > 0 ? 3 : 0;
  const share = (period: Work['periods'][number], band: number) => period.bands[band] * 100 / period.n;
  const counts = recent ? ['第一年', '第三年'] : ['早期', '近年'];

  return (
    <article className={c.work}>
      <h3>《{label}》{work.id === 302189 && '第一部分'}</h3>
      <div className={c.result}>
        <strong style={{ color }}>{delta > 0 ? '+' : '−'}{Math.abs(delta).toFixed(2)} 分</strong>
        <span>{work.premiere} 年首播 · 均分 {first.mean.toFixed(2)} → {last.mean.toFixed(2)}</span>
      </div>
      <div className={c.legend}>
        {work.periods.map((p, i) => <span key={p.window[0]}><b style={{ color: i ? color : blueColor }}>■</b> {counts[i]} {p.n.toLocaleString()} 条</span>)}
      </div>
      <Chart width={680} height={160} className={c.chart} role="img" aria-label={`${label}两个时期的带分短评在四个分数段的占比`}>
        <Line from={{ x: 8, y: 120 }} to={{ x: 670, y: 120 }} stroke="currentColor" strokeOpacity={0.25} />
        {bands.map((band, i) => (
          <Group key={band} left={i * 170 + 84}>
            {work.periods.map((p, j) => {
              const value = share(p, i);
              const x = j ? 2 : -31;
              return <Group key={j}>
                <Bar x={x} y={120 - value * 1.35} width={29} height={value * 1.35} fill={j ? color : blueColor} rx={2} />
                <text x={j ? 23 : -23} y={112 - value * 1.35} textAnchor="middle" style={{ fill: 'currentColor', fontSize: 17 }}>{Math.round(value)}%</text>
              </Group>;
            })}
            <text x={0} y={149} textAnchor="middle" style={{ fill: 'currentColor', fontSize: 19 }}>{band}</text>
          </Group>
        ))}
      </Chart>
      <p className={c.findings}>{bands[focusBand]}短评从 <strong>{share(first, focusBand).toFixed(1)}%</strong> 增到 <strong>{share(last, focusBand).toFixed(1)}%</strong>。{observations[work.id]}</p>
      {work.quotes.map((q, i) => <ReviewQuote key={q.id} quote={q} color={i ? color : blueColor} />)}
    </article>
  );
}

export function RatingCases({ recent = false }: { recent?: boolean }) {
  return (
    <AnalysisPage
      eyebrow={recent ? '新番涨跌幅最大的两部' : '老片涨跌幅最大的两部'}
      title={recent ? '从第一年到第三年，《86》涨了，《国王排名》跌了' : '《轻音少女 第二季》涨得最多，《高达 0083》跌得最狠'}
      description={recent
        ? `2020〜2022 年开播的日本 TV，首播后第一年和第三年分别至少有 80、150 条带分短评。${data.recentN} 部里有 ${data.recentSummary.declined} 部降分，全组平均降了 ${Math.abs(data.recentSummary.delta).toFixed(2)} 分。`
        : `早期（2009〜2014）至少 80 条带分短评，近年（2020〜2026）至少 150 条。${data.oldN} 部里有 ${data.oldSummary.declined} 部降分，全组平均降了 ${Math.abs(data.oldSummary.delta).toFixed(2)} 分。`}
      note={recent
        ? '回到那批老片，除了分数，大家夸和骂的地方也变了吗？'
        : '换成近几年的新番，从首播第一年到第三年，口碑会变多少？'}
    >
      <div className={styles.classes.pair}>
        {(recent ? data.recent : data.old).map(work => <WorkCard key={work.id} work={work} recent={recent} />)}
      </div>
    </AnalysisPage>
  );
}
