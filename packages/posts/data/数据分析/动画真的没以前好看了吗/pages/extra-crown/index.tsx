import { Bar, Chart, Group, Line } from '@blog/mdx-chart';
import { Table } from '@blog/mdx-slide';
import { AnalysisPage } from '../../components/analysis-page';
import { ReviewQuote } from '../classics-divergence';
import data from '../extra-ratings.json';
import { blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import styles from './style.jss';

const { crown, gateway } = data;
const [early, late] = crown.periods;
const c = s2.classes;
const s = styles.classes;
const colors = [blueColor, warmColor];
const percent = (n: number, total: number) => `${(100 * n / total).toFixed(1)}%`;
const sum = (counts: number[]) => counts.reduce((total, n) => total + n, 0);

function scoreSummary({ counts }: typeof early) {
  const total = sum(counts);
  const points = counts.reduce((total, n, i) => total + n * (i + 1), 0);
  return {
    total, mean: points / total, bottom: sum(counts.slice(0, 2)),
    withoutBottom: (points - counts[0] - 2 * counts[1]) / sum(counts.slice(2)),
    middle: percent(sum(counts.slice(5, 7)), total),
    high: percent(sum(counts.slice(6)), total),
    shares: counts.map(n => 100 * n / total),
  };
}

export function CrownScores() {
  const scores = crown.periods.map(scoreSummary);
  const [a, b] = scores;
  return (
    <AnalysisPage
      eyebrow="番外 · 《罪恶王冠》"
      title="《罪恶王冠》当年没少挨骂，怎么还涨分了？"
      description={`TV 正篇的短评均分从 ${a.mean.toFixed(3)} 升到 ${b.mean.toFixed(3)}，涨了 ${(b.mean - a.mean).toFixed(2)} 分。可打 7 分及以上的比例，反倒从 ${a.high} 降到了 ${b.high}。`}
    >
      <div className={c.body}>
        <figure className={c.panel}>
          <div className={c.panelHeader}>
            <h3>每个分数占全部带分短评的比例</h3>
            <div className={c.legend}>
              <span><i style={{ color: blueColor }}>■</i> 2011〜2014 年 · {a.total} 条</span>
              <span><i style={{ color: warmColor }}>■</i> 2020〜2026 年 · {b.total.toLocaleString('zh-CN')} 条</span>
            </div>
          </div>
          <Chart width={1120} height={600} className={c.chart} role="img"
            aria-label={a.shares.map((v, i) => `${i + 1} 分从 ${v.toFixed(1)}% 到 ${b.shares[i].toFixed(1)}%`).join('，')}>
            <Group left={68} top={48}>
              {[0, 10, 20, 30].map(tick => (
                <Group top={(30 - tick) * 16} key={tick}>
                  <Line from={{ x: 0, y: 0 }} to={{ x: 1040, y: 0 }} stroke="currentColor" strokeOpacity={tick ? 0.12 : 0.35} />
                  <text x={-12} y={7} textAnchor="end" className={c.svgMuted}>{tick}%</text>
                </Group>
              ))}
              {a.shares.map((_, i) => (
                <Group key={i} left={52 + 104 * i}>
                  {scores.map(({ shares }, j) => {
                    const h = shares[i] * 16;
                    const center = j ? 21 : -21;
                    return (
                      <Group key={j} left={center} top={480 - h}>
                        <Bar x={-17} y={0} width={34} height={h} rx={3} fill={colors[j]} />
                        <text y={-10} textAnchor="middle" className={c.svgValue} style={{ fontSize: 19 }}>{shares[i].toFixed(1)}</text>
                      </Group>
                    );
                  })}
                  <text y={526} textAnchor="middle" className={c.svgLabel} style={{ fontSize: 23 }}>{i + 1} 分</text>
                </Group>
              ))}
            </Group>
          </Chart>
        </figure>
        <aside className={c.insights}>
          <div>
            <strong>打 1、2 分的人少了</strong>
            <p>近年短评数量翻了不止一倍，打这两档分数的人却从 <strong>{a.bottom} 人减到 {b.bottom} 人</strong>，占比从 {percent(a.bottom, a.total)} 降到 {percent(b.bottom, b.total)}。</p>
          </div>
          <div>
            <strong>六七分成了多数</strong>
            <p>打 6、7 分的比例从 {a.middle} 升到 <strong>{b.middle}</strong>。试着把两期的 1、2 分都拿掉，剩下的均分从 {a.withoutBottom.toFixed(2)} 到 {b.withoutBottom.toFixed(2)}，涨幅就消失了。</p>
          </div>
          <p className={c.transition}>当年有人说，这片子就剩歌好听了。十几年后，歌好听能值几分？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}

function ReasonShares({ index, positive }: { index: number; positive: boolean }) {
  const shares = crown.periods.map(p => positive ? p.pos[index] / p.praise : p.neg[index] / p.criticism);
  return (
    <div className={s.comparison}>
      <span className={s.bars} aria-hidden="true">
        {shares.map((v, i) => <i key={i} style={{ width: `${v / 0.6 * 100}%`, background: colors[i] }} />)}
      </span>
      <span>{shares.map(v => percent(v, 1)).join(' → ')}</span>
    </div>
  );
}

export function CrownVoices() {
  return (
    <AnalysisPage
      eyebrow="番外 · 《罪恶王冠》"
      title="剧本照样挨骂，音乐能加几分？"
      description={`合并各批次已标注的 15〜200 字短评，早期 ${early.praise + early.criticism} 条，近年 ${late.praise + late.criticism} 条。分别看好评里夸什么、低分里批评什么，一条可以有多个理由。`}
    >
      <div className={s.columns}>
        <div className={s.evidence}>
          <Table className={s.table} rows={crown.dimensions.map((label, index) => ({ label, index }))} rowKey={r => r.label}
            aria-label="罪恶王冠两期七个维度的好评和批评占比"
            columns={[
              { key: 'dim', rowHeader: true, heading: <>评价维度<small><span style={{ color: blueColor }}>早期</span> → <span style={{ color: warmColor }}>近年</span></small></>, render: r => r.label },
              { key: 'pos', heading: <>7〜10 分里夸<small>{early.praise} 条 → {late.praise} 条</small></>, render: r => <ReasonShares index={r.index} positive /> },
              { key: 'neg', heading: <>1〜6 分里批评<small>{early.criticism} 条 → {late.criticism} 条</small></>, render: r => <ReasonShares index={r.index} positive={false} /> },
            ]}
          />
          <p>两期好评里都有四成多夸视听，低分里都有一半以上批评剧情。近年的好评里，更多人提到<strong>看得爽、看得过瘾</strong>。</p>
        </div>
        <div className={s.quotes}>
          {crown.reactions.map(q => <ReviewQuote key={q.id} quote={q} color={q.date < '2015' ? blueColor : warmColor} />)}
          <p className={s.bottom}>同一条短评里既夸制作又批评剧情的，早期有 {early.both} 条，近年有 {late.both} 条。其中打六七分的比例从 <strong>{percent(early.middle, early.both)} 升到 {percent(late.middle, late.both)}</strong>。</p>
        </div>
      </div>
    </AnalysisPage>
  );
}

export function GatewayAnime() {
  const [first, last] = gateway[0].periods;
  const rows = gateway.flatMap(work => work.periods.map((period, i) => ({
    ...period, title: work.title, era: i ? '近年' : '早期',
  })));
  return (
    <AnalysisPage
      eyebrow="番外 · 入宅作"
      title="有一分，给当年入坑的自己"
      description="不限字数，找出提到“入宅、入坑、启蒙、入门”任一词的带分短评。再逐条读完《罪恶王冠》的这 165 条。"
      note="《刀剑神域》和《罪恶王冠》都涨了分，又都靠架空设定展开。群友问，换成更贴近现实的故事，会怎样？"
    >
      <div className={s.columns}>
        <div className={s.evidence}>
          <Table className={s.table} rows={rows} rowKey={r => r.title + r.era} aria-label="两部作品提到入宅等四个词和未提到的短评均分对比"
            columns={[
              { key: 'title', heading: '作品', rowHeader: true, render: r => r.title },
              { key: 'era', heading: '时期', render: r => <span style={{ color: r.era === '早期' ? blueColor : warmColor }}>{r.era}</span> },
              { key: 'hits', heading: '提到 / 全部', render: r => `${r.hits} / ${r.n.toLocaleString('zh-CN')}` },
              { key: 'percent', heading: '占比', render: r => percent(r.hits, r.n) },
              { key: 'hitMean', heading: '提到的均分', render: r => <strong>{r.hitMean.toFixed(2)}</strong> },
              { key: 'otherMean', heading: '其余均分', render: r => r.otherMean.toFixed(2) },
            ]}
          />
          <h3>如果把这些短评都拿掉呢？</h3>
          <p>《罪恶王冠》的涨幅从 <strong>0.16 分缩到 {(last.otherMean - first.otherMean).toFixed(2)} 分</strong>，《刀剑神域》从 0.52 分缩到 {(gateway[1].periods[1].otherMean - gateway[1].periods[0].otherMean).toFixed(2)} 分。</p>
          <p>有人只是在推荐新人看，也有人重看后给了低分。光靠这四个词，算不出情怀到底值几分。</p>
        </div>
        <div className={s.quotes}>
          <h3>《罪恶王冠》的近年短评</h3>
          {crown.memory.map(q => <ReviewQuote key={q.id} quote={q} color={warmColor} />)}
          <p className={s.bottom}>近年这 {last.hits} 条里，至少有 <strong>{crown.direct} 条</strong>明确说，自己的入坑经历或情怀影响了打分。</p>
        </div>
      </div>
    </AnalysisPage>
  );
}
