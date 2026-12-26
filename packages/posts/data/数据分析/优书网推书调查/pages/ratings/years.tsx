import { Chart } from '@blog/mdx-chart';
import { Fragment } from 'react';
import { ContentPage } from '../../components/content-page';
import { accentColor, secondaryColor } from '../constants';
import { ReaderQuote } from './index';
import { annual, history, wanming } from './scores.json';
import styles from './style.jss';

const c = styles.classes;

function StarMeter({ value }: { value: number }) {
  return (
    <div className={value < 3 ? `${c.meter} ${c.low}` : c.meter}>
      <div aria-hidden="true"><i style={{ width: `${value * 20}%` }} /></div>
      <b>{value.toFixed(2)}</b>
    </div>
  );
}

export function AnnualScores() {
  const mark = (title: string) => title === '晚明' ? c.accent : title === '诡秘之主' ? c.mystery : undefined;
  const last = annual.at(-1)!;
  return (
    <ContentPage label="第二节 · 那些年大家追过的书" title="最热的书，和评分最高的书"
      lead="全站高分榜前头不是名著，就是当年的声援现场。换个法子，从每年热度前百里挑出当年均星最高的那本呢？"
      closing={<p>
        十四年里，两边第一从没撞上：右边常是老书，2020 年《诡秘之主》也排在《这本书有妖气》后头。<br />
        更反常的是左边：近几年热度第一越打越低，到 {last.year} 年只剩 <strong>{last.hotMean.toFixed(2)} 星</strong>——年度第一怎么成差评书了？
      </p>}>
      <div className={c.years}>
        <div><span>年份</span><span>留评人数最多</span><span>当年均星</span><span>热门书里平均星级最高</span><span>当年均星</span></div>
        {annual.map(row => (
          <div key={row.year}>
            <time>{row.year}</time>
            <span className={mark(row.hot)}>{row.hot}</span>
            <StarMeter value={row.hotMean} />
            <span className={mark(row.best)}>{row.best}</span>
            <StarMeter value={row.mean} />
          </div>
        ))}
      </div>
    </ContentPage>
  );
}

function WanMingChart() {
  const width = 940;
  const height = 558;
  const left = 72;
  const step = 70;
  const top = 18;
  const bottom = height - 48;
  const xAt = (i: number) => left + i * step;
  const yAt = (v: number) => top + (5 - v) * ((bottom - top) / 3);

  const bookLine = wanming.map((d, i) => `${i === 0 ? 'M' : 'L'}${xAt(i)},${yAt(d.mean).toFixed(1)}`).join(' ');
  const siteLine = wanming.map((d, i) => `${i === 0 ? 'M' : 'L'}${xAt(i)},${yAt(d.siteMean).toFixed(1)}`).join(' ');
  const gapArea = [
    ...wanming.map((d, i) => `${xAt(i)},${yAt(d.mean).toFixed(1)}`),
    ...[...wanming].reverse().map((d, rev) => `${xAt(wanming.length - 1 - rev)},${yAt(d.siteMean).toFixed(1)}`),
  ].join(' ');

  const siteLabelYears = new Set([2012, 2015, 2019, 2021, 2023, 2024]);

  return (
    <Chart width={width} height={height} role="img" aria-label="2012 至 2024 年《晚明》历年均星与优书网全站均星对比：《晚明》十三年始终稳在 4.22 到 4.64 星之间，同期全站均星从 4.06 跌至 2.73，2019 年与 2023 年《晚明》两度位列年度高分榜首。">
      {[5, 4, 3, 2].map(tick => {
        const y = yAt(tick);
        const mid = tick === 3;
        return (
          <Fragment key={tick}>
            <line x1={left - 12} x2={width - 12} y1={y} y2={y}
              stroke="currentColor" strokeOpacity={tick === 2 ? 0.28 : mid ? 0.24 : 0.12}
              strokeDasharray={mid ? '6 6' : undefined} />
            <text x={left - 22} y={y + 7} textAnchor="end" fontSize={21} fill="currentColor" fillOpacity={0.62}>
              {tick} 星
            </text>
          </Fragment>
        );
      })}
      <polygon points={gapArea} fill={secondaryColor} fillOpacity={0.1} />
      <path d={siteLine} fill="none" stroke="currentColor" strokeOpacity={0.48} strokeWidth={2.5} strokeDasharray="7 5" />
      <path d={bookLine} fill="none" stroke={secondaryColor} strokeWidth={3.5} strokeLinejoin="round" />
      {wanming.map((d, i) => {
        const x = xAt(i);
        const yb = yAt(d.mean);
        const ys = yAt(d.siteMean);
        return (
          <Fragment key={d.year}>
            {d.best && (
              <line x1={x} x2={x} y1={yb + 10} y2={ys - 8} stroke={accentColor} strokeOpacity={0.38} strokeWidth={2} strokeDasharray="4 4" />
            )}
            <circle cx={x} cy={ys} r={4} fill="currentColor" fillOpacity={0.5} />
            {siteLabelYears.has(d.year) && (
              <text x={x} y={ys + 30} textAnchor="middle" fontSize={20} fill="currentColor" fillOpacity={0.65}>
                {d.siteMean.toFixed(2)}
              </text>
            )}
            <circle cx={x} cy={yb} r={d.best ? 7.5 : 5.5} fill={d.best ? accentColor : secondaryColor} />
            <text x={x} y={yb - (d.best ? 19 : 16)} textAnchor="middle" fontSize={d.best ? 23 : 20}
              fontWeight={d.best ? 700 : 500} fill={d.best ? accentColor : 'currentColor'}>
              {d.mean.toFixed(2)}
            </text>
            <text x={x} y={bottom + 38} textAnchor="middle" fontSize={21}
              fontWeight={d.best ? 700 : 400} fill={d.best ? accentColor : 'currentColor'}>
              {d.year}
            </text>
          </Fragment>
        );
      })}
    </Chart>
  );
}

export function WanMing() {
  return (
    <ContentPage label="第二节 · 同一本书的十三年" title="十三年稳在四星以上的《晚明》"
      lead="前面年表里，2012 年就有人评过的《晚明》，在 2019 和 2023 年两度登顶。看看这十三年，它的评分是怎么走的。"
      closing={<p>
        十三年里，全站的平均星级一路往下走，《晚明》却一直稳在 4.2 星以上。隔了八年，两位书友夸的都是它的战场描写。<br />
        像《晚明》这样八分以上的公认好书，员丘评过几本呢？
      </p>}>
      <div className={c.wanming}>
        <div>
          <div className={c.chartLegend} aria-hidden="true">
            <span><i style={{ background: secondaryColor }} />《晚明》均星</span>
            <span><b style={{ background: accentColor }} />年度高分榜首</span>
            <span><s />全站均星</span>
          </div>
          <WanMingChart />
        </div>
        <div>
          <ReaderQuote review={history[0]} showLikes />
          <ReaderQuote review={history[1]} showLikes />
        </div>
      </div>
    </ContentPage>
  );
}
