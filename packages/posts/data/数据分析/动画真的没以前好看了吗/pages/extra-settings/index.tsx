import { Bar, Chart, Group, Line, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import data from '../extra-ratings.json';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';

const { settings, examples } = data;
const c = s2.classes;
const [real, mixed, fantasy] = settings.map(row => row.school);
const signed = (n: number, digits = 2) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(digits);
const changeX = scaleLinear({ domain: [-0.30, 0], range: [356, 836] });
const scoreX = scaleLinear({ domain: [5, 9.5], range: [262, 786] });

function SettingChart({ scope }: { scope: 'school' | 'all' }) {
  const school = scope === 'school';
  const rows = settings.map(row => ({ ...row[scope], label: row.label }));
  const total = rows.reduce((n, r) => n + r.n, 0);
  return (
    <figure className={c.panel}>
      <div className={c.panelHeader}>
        <h3>{school ? '带“校园”或“恋爱”标签的' : '扩大到全部已分类的'} {total} 部日本 TV</h3>
        <span className={c.legend}>每部等权</span>
      </div>
      <Chart width={1120} height={266} className={c.chart} role="img"
        aria-label={rows.map(r => `${r.label}${r.n}部，均分变化${signed(r.late - r.early, 3)}分，其中${r.rising}部涨分`).join('。')}>
        <text x={0} y={30} className={c.svgMuted}>故事设定</text>
        <text x={260} y={30} textAnchor="end" className={c.svgMuted}>部数</text>
        <text x={836} y={30} textAnchor="end" className={c.svgMuted}>均分变化（分）</text>
        <text x={1112} y={30} textAnchor="end" className={c.svgMuted}>涨分作品占比</text>
        <Line from={{ x: changeX(0), y: 48 }} to={{ x: changeX(0), y: 258 }} stroke="currentColor" strokeOpacity={0.4} />
        {rows.map((row, i) => {
          const delta = row.late - row.early;
          const x = changeX(delta);
          return (
            <Group key={row.label} top={48 + i * 70}>
              <Line from={{ x: 0, y: 0 }} to={{ x: 1112, y: 0 }} stroke="currentColor" strokeOpacity={0.12} />
              <text x={0} y={44} className={c.svgLabel} style={{ fontSize: 24 }}>{row.label}</text>
              <text x={260} y={44} textAnchor="end" className={c.svgLabel} style={{ fontSize: 24 }}>{row.n}</text>
              <Bar x={x} y={21} width={changeX(0) - x} height={28} rx={3} fill={school ? warmColor : blueColor} />
              <text x={x - 14} y={44} textAnchor="end" className={c.svgValue} style={{ fontSize: 24 }}>{signed(delta, 3)}</text>
              <text x={1112} y={44} textAnchor="end" className={c.svgValue} style={{ fontSize: 24 }}>
                {(100 * row.rising / row.n).toFixed(1)}%（{row.rising} 部）
              </text>
            </Group>
          );
        })}
      </Chart>
    </figure>
  );
}

export function SettingComparison() {
  return (
    <AnalysisPage
      eyebrow="番外 · 群友的猜想"
      title="故事越贴近现实，越容易掉分吗？"
      description="把 2008〜2014 年首播的日本 TV 按设定分组。比较 2009〜2014 和 2020〜2026 年的均分，两期各至少 30 条带分短评。"
      note="分组有主观性，627 部里有 16 部难以归类，暂时留出。校园、恋爱取自 Bangumi 条目前 12 个用户标签和元标签。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <SettingChart scope="school" />
          <SettingChart scope="all" />
        </div>
        <aside className={c.insights}>
          <div>
            <strong>《未闻花名》算哪一组？</strong>
            <p>《龙与虎》写现实日常，《约会大作战》靠架空设定展开。《未闻花名》和《CLANNAD AS》都借超自然设定讲身边人的故事，放在中间。</p>
          </div>
          <div>
            <strong>只看校园、恋爱，确实如此</strong>
            <p>从现实到架空，三组平均跌幅越来越小。不过，架空组只有 {fantasy.n} 部。放回全部题材，<strong>架空组反而跌得略多</strong>。</p>
          </div>
          <p className={c.transition}>校园恋爱番里，架空组更常涨分。那它们后来拿到的分数也更高吗？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}

export function SettingScores() {
  const allFantasy = data.settings[2].all;
  return (
    <AnalysisPage
      eyebrow="番外 · 校园与恋爱"
      title="《约会大作战》涨了半分，还是没到 7 分"
      description={`回到这 159 部校园或恋爱动画。架空组从 ${fantasy.early.toFixed(2)} 分起步，现实组起点是 ${real.early.toFixed(2)} 分。两组一开始就差了半分多。`}
      note={`再看全部 611 部日本 TV，架空组有 ${allFantasy.rising} 部涨了分，其中 ${allFantasy.below7} 部近年仍低于 7 分，涨分作品的近年均分是 ${allFantasy.risingLate.toFixed(2)}。`}
    >
      <div className={c.body}>
        <figure className={c.panel}>
          <div className={c.panelHeader}>
            <h3>选八部看看，按近年均分从高到低排列</h3>
            <div className={c.legend}>
              <span><i style={{ color: blueColor }}>○</i> 早期</span>
              <span><i style={{ color: accentColor }}>●</i> 近年涨分</span>
              <span><i style={{ color: warmColor }}>●</i> 近年降分</span>
            </div>
          </div>
          <Chart width={1120} height={630} className={c.chart} role="img"
            aria-label={examples.map(r => `${r.name}从${r.early.toFixed(2)}到${r.late.toFixed(2)}分`).join('。')}>
            <text x={0} y={32} className={c.svgMuted}>作品</text>
            <text x={963} y={32} textAnchor="end" className={c.svgMuted}>早期 → 近年</text>
            <text x={1112} y={32} textAnchor="end" className={c.svgMuted}>涨跌（分）</text>
            {[5, 6, 7, 8, 9].map(tick => (
              <Group key={tick} left={scoreX(tick)}>
                <text y={32} textAnchor="middle" className={tick === 7 ? c.svgValue : c.svgMuted}>{tick} 分</text>
                <Line from={{ x: 0, y: 49 }} to={{ x: 0, y: 620 }} stroke="currentColor" strokeOpacity={tick === 7 ? 0.45 : 0.1} />
              </Group>
            ))}
            {examples.map((r, i) => {
              const delta = r.late - r.early;
              const color = delta > 0 ? accentColor : warmColor;
              return (
                <Group key={r.id} top={55 + i * 70}>
                  <Line from={{ x: 0, y: 0 }} to={{ x: 1112, y: 0 }} stroke="currentColor" strokeOpacity={0.1} />
                  <text x={0} y={44} className={c.svgLabel} style={{ fontSize: 23 }}>{r.name}</text>
                  <Line from={{ x: scoreX(r.early), y: 35 }} to={{ x: scoreX(r.late), y: 35 }} stroke={color} strokeWidth={5} />
                  <circle cx={scoreX(r.early)} cy={35} r={8} fill="none" stroke={blueColor} strokeWidth={4} />
                  <circle cx={scoreX(r.late)} cy={35} r={10} fill={color} />
                  <text x={963} y={44} textAnchor="end" className={c.svgLabel} style={{ fontSize: 23 }}>
                    {r.early.toFixed(2)} → {r.late.toFixed(2)}
                  </text>
                  <text x={1112} y={44} textAnchor="end" className={c.svgValue} style={{ fontSize: 24, fill: color }}>{signed(delta)}</text>
                </Group>
              );
            })}
          </Chart>
        </figure>
        <aside className={c.insights}>
          <div>
            <strong>只看涨分的作品</strong>
            <p>架空组涨分的 {fantasy.rising} 部，近年平均 {fantasy.risingLate.toFixed(2)} 分，<strong>其中 {fantasy.below7} 部还不到 7 分</strong>。现实组涨分的 {real.rising} 部平均 {real.risingLate.toFixed(2)} 分，中间组的 {mixed.rising} 部平均 {mixed.risingLate.toFixed(2)} 分。</p>
          </div>
          <div>
            <strong>一个系列能影响多大？</strong>
            <p>拿掉《约会大作战》两季，架空组平均降幅从 {Math.abs(fantasy.late - fantasy.early).toFixed(2)} 分扩大到 {Math.abs(data.excludingDateALive).toFixed(2)} 分，和现实组的 {Math.abs(real.late - real.early).toFixed(2)} 分就差得更少了。</p>
          </div>
          <p className={c.transition}>再看《龙与虎》。它跌了 0.35 分，近年还有 <strong>7.89 分</strong>，依然比涨了半分的《约会大作战》高出将近一分。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
