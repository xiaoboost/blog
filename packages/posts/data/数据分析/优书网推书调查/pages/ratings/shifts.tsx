import { Chart } from '@blog/mdx-chart';
import { Fragment } from 'react';
import { ContentPage } from '../../components/content-page';
import { accentColor, secondaryColor } from '../constants';
import { formatNumber, percentage, total } from '../data';
import { annual, backlash, bins, fourBuckets, fourMedian, fourMissing, allMedian, hotCases, selection, veterans, withoutOneStar } from './scores.json';
import styles from './shifts.jss';
import ratingStyles from './style.jss';

const c = styles.classes;
const rc = ratingStyles.classes;

const starPalette = [
  { label: '一星', color: accentColor, opacity: 0.95 },
  { label: '二星', color: accentColor, opacity: 0.48 },
  { label: '三星', color: 'currentColor', opacity: 0.16 },
  { label: '四星', color: secondaryColor, opacity: 0.56 },
  { label: '五星', color: secondaryColor, opacity: 0.95 },
] as const;

export function HotBacklash() {
  const low2024 = annual.at(-1)!.top10Low;
  return (
    <ContentPage label="第二节 · 热度榜里的差评" title="热度第一，怎么变成被骂上来的了？"
      lead={`2011 到 2017 年，每年热度前十里没有一本低于三星；到了 2024 年，前十里有 ${low2024} 本平均不到三星。`}
      closing={<p>
        有人打五星给作者撑腰，也有人特意跑来打一星「平衡」一下。<br />
        这么一想，墨惜这一星，拉低了《我不是文豪》的评分，倒还帮它在热度榜上添了一票。
      </p>}>
      <div className={c.backlash}>
        <div className={c.cases}>
          <div className={c.legend} aria-hidden="true">
            {starPalette.map(item => (
              <span key={item.label}>
                <i style={{ background: item.color, opacity: item.opacity }} />
                {item.label}
              </span>
            ))}
          </div>
          {hotCases.map(book => {
            const sum = total(book.stars);
            return (
              <div key={`${book.year}-${book.title}`} className={c.caseItem}>
                <header>
                  <h3>
                    <time>{book.year}</time>
                    《{book.title}》
                    <span>{book.author}</span>
                  </h3>
                  <b className={book.mean < 3 ? c.lowScore : undefined}>{book.mean.toFixed(2)} 星</b>
                </header>
                <div className={c.stackedBar} role="img" aria-label={`${book.year} 年《${book.title}》，一星占 ${percentage(book.stars[0], sum)}，五星占 ${percentage(book.stars[4], sum)}`}>
                  {book.stars.map((count, i) => (
                    <i key={i} style={{ width: `${100 * count / sum}%`, background: starPalette[i].color, opacity: starPalette[i].opacity }} />
                  ))}
                </div>
                <p>一星 {percentage(book.stars[0], sum)} · 五星 {percentage(book.stars[4], sum)}（{formatNumber(book.votes)} 人打分）</p>
              </div>
            );
          })}
        </div>
        <div className={c.quotes}>
          {backlash.map(item => (
            <figure key={item.name} className={rc.quote}>
              <figcaption>
                <strong>{item.name}</strong>
                <span aria-label={`${item.stars} 星`}>{'★'.repeat(item.stars)}{'☆'.repeat(5 - item.stars)}</span>
                <time>{item.date}</time>
                <em>《{item.book}》</em>
              </figcaption>
              <blockquote>{item.quote}</blockquote>
            </figure>
          ))}
        </div>
      </div>
    </ContentPage>
  );
}

export function WithoutOneStar() {
  const peak = Math.max(...withoutOneStar.map(book => book.remaining));
  return (
    <ContentPage label="第二节 · 热度榜里的差评" title="不算一星，《我不是文豪》还能排第一吗？"
      lead="我把 2024 年全站的一星书评暂且搁到一边，按剩下的留评人数重新排了一遍。原来排在前五的这几本，名次全变了。"
      closing={<p>
        《我不是文豪》让出了第一，好歹还排在第三。倒是《炮火弧线》，一下子从第五名掉到了<strong>第二十名</strong>。<br />
        究竟是这几本书格外招人骂，还是这些年优书网的书友们打分越来越严了？
      </p>}>
      <table className={c.reranked} aria-label="2024 年热度榜前五名去掉一星书评前后的全站排名">
        <thead>
          <tr>
            <th scope="col">书名</th><th scope="col">留评人数</th><th scope="col">其中打一星</th>
            <th scope="col">去掉一星后还剩</th><th scope="col">热度排名变化</th>
          </tr>
        </thead>
        <tbody>
          {withoutOneStar.map(book => (
            <tr key={book.title}>
              <th scope="row">{book.title}</th>
              <td>{book.readers} 人</td>
              <td>{book.ones} 人</td>
              <td>
                <div className={c.remaining}>
                  <i aria-hidden="true" style={{ width: `${100 * book.remaining / peak}%` }} />
                  <span>{book.remaining} 人</span>
                </div>
              </td>
              <td>
                <div className={c.rankChange}>
                  <span>{book.rank}</span><span>→</span>
                  <strong style={{ color: book.newRank < book.rank ? secondaryColor : accentColor }}>{book.newRank}</strong>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ContentPage>
  );
}

function StarShiftChart() {
  const width = 1190;
  const height = 614;
  const top = 44;
  const bottom = height - 48;
  const barHeight = bottom - top;
  const step = 86;
  const barWidth = 58;

  return (
    <Chart width={width} height={height} role="img" aria-label="2011 至 2024 年优书网全站星级占比与平均星级变化，均星从 4.13 降到 2.73，2021 年一二星占比首次超过四五星。">
      <line x1={7} x2={width - 7} y1={top + barHeight / 2} y2={top + barHeight / 2}
        stroke="currentColor" strokeOpacity={0.22} strokeDasharray="6 6" />
      <line x1={7} x2={width - 7} y1={bottom} y2={bottom} stroke="currentColor" strokeOpacity={0.28} />
      {annual.map((row, i) => {
        const cx = 36 + i * step;
        const x = cx - barWidth / 2;
        const sum = total(row.stars);
        let y = bottom;
        const low = row.allMean < 3;
        return (
          <Fragment key={row.year}>
            {row.stars.map((count, s) => {
              const h = barHeight * count / sum;
              y -= h;
              return (
                <rect key={s} x={x} y={y} width={barWidth} height={Math.max(0, h - 1)}
                  fill={starPalette[s].color} fillOpacity={starPalette[s].opacity} />
              );
            })}
            <text x={cx} y={top - 16} textAnchor="middle" fontSize={24}
              fontWeight={low ? 700 : 500} fill={low ? accentColor : 'currentColor'}>
              {row.allMean.toFixed(2)}
            </text>
            <text x={cx} y={bottom + 38} textAnchor="middle" fontSize={23}
              fontWeight={row.year === 2021 ? 700 : 400} fill={row.year === 2021 ? accentColor : 'currentColor'}>
              {row.year}
            </text>
          </Fragment>
        );
      })}
    </Chart>
  );
}

export function RatingShift() {
  const pick = (year: number) => {
    const row = annual.find(item => item.year === year)!;
    const sum = total(row.stars);
    return {
      year,
      mean: row.allMean.toFixed(2),
      high: percentage(row.stars[3] + row.stars[4], sum),
      low: percentage(row.stars[0] + row.stars[1], sum),
    };
  };
  const y2011 = pick(2011);
  const y2021 = pick(2021);
  const y2024 = pick(2024);

  return (
    <ContentPage label="第二节 · 十四年的打分变迁" title="优书网，是一直这么严苛吗？"
      lead="把 2011 到 2024 年所有带分书评按年排开，四五星从八成一路滑到不到三成，一二星反倒逼近半数。"
      closing={<p>
        回头看一年打出一千多条一星的员丘，他其实没那么孤单。<br />
        而在一个新书动辄被骂上热榜、一二星快占一半的社区里，高分榜首反倒越发留给了完结多年的老书。
      </p>}>
      <div className={c.shift}>
        <StarShiftChart />
        <div className={c.aside}>
          <div className={c.legend}>
            {[...starPalette].reverse().map(item => (
              <span key={item.label}>
                <i style={{ background: item.color, opacity: item.opacity }} />
                {item.label}
              </span>
            ))}
          </div>
          <div className={c.milestones}>
            <div>
              <time>{y2011.year}</time>
              <span>均星 {y2011.mean}<br /><em>四五星 {y2011.high}</em> · 一二星 {y2011.low}</span>
            </div>
            <div>
              <time>{y2021.year}</time>
              <span>均星 <strong>{y2021.mean}</strong>（首次跌破三星）<br /><strong>一二星 {y2021.low}</strong> 反超四五星 {y2021.high}</span>
            </div>
            <div>
              <time>{y2024.year}</time>
              <span>均星 <strong>{y2024.mean}</strong><br />四五星 {y2024.high} · <strong>一二星 {y2024.low}</strong></span>
            </div>
          </div>
          <p className={c.veteran}>
            不只是涌进了新书友——2016 年前与 2022 年后都评过的 <strong>{formatNumber(veterans.people)} 位</strong>老账号，当年平均打 <strong>{veterans.early.toFixed(2)} 星</strong>，后来也掉到了 <b>{veterans.late.toFixed(2)} 星</b>。
          </p>
        </div>
      </div>
    </ContentPage>
  );
}

export function NotMyType() {
  const yin = selection.highestRated;
  const eightPlus = total(bins.slice(80));
  const peak = Math.max(...fourBuckets.map(item => item.count));
  const [pros, cons] = yin.quote.split('\n');
  const marker = '这不是我的菜。';
  const before = cons.slice(0, cons.indexOf(marker));
  const tags: Record<string, string> = {
    '7.0 ～ 7.9 分': '《我当阴阳先生的那几年》',
    '6.0 ～ 6.9 分': '《最佳影星》',
  };

  return (
    <ContentPage label="第二节 · 高分榜的尽头" title="「这不是我的菜。」"
      lead={`优书网上有 ${formatNumber(eightPlus)} 本八分以上的书，员丘 2024 年评过的 1,722 本里，一本都没对上。他评过分数最高的那本，拿了 ${yin.score.toFixed(1)} 分。`}
      closing={<p>
        热门的他大多不看，他自己打四星的书，站内中位数也才 <strong>{fourMedian.toFixed(1)} 分</strong>，碰到 7.9 分那本还说「不是我的菜」。<br />
        兜了这么大一圈，不如干脆别翻榜单了，直接去看看他自己喜欢什么怎么样？
      </p>}>
      <div className={c.finale}>
        <div className={c.reviewCard}>
          <header>
            <h3>《{yin.title}》</h3>
            <span>站内 {yin.score.toFixed(1)} 分 · {yin.people} 人评分</span>
          </header>
          <figure>
            <figcaption>
              <strong>员丘</strong>
              <span aria-label={`${yin.stars} 星`}>{'★'.repeat(yin.stars)}{'☆'.repeat(5 - yin.stars)}</span>
              <time>{yin.date}</time>
            </figcaption>
            <blockquote>
              <p>{pros}</p>
              <p>{before}<strong>{marker}</strong></p>
            </blockquote>
          </figure>
        </div>
        <div className={c.buckets}>
          <h3>员丘 37 本四星书的站内评分</h3>
          <p>有分的 {37 - fourMissing} 本中位数仅 {fourMedian.toFixed(1)} 分（全站 {allMedian.toFixed(1)} 分），另有 {fourMissing} 本暂无评分</p>
          <div className={c.bucketList} aria-label="员丘 37 本四星书按站内评分分段数量">
            {fourBuckets.map(({ label, count }) => {
              const high = label.startsWith('8') || label.startsWith('7') || label.startsWith('6');
              return (
                <div key={label}>
                  <span>{label}</span>
                  <div className={c.barCell}>
                    {count > 0 && (
                      <i style={{
                        width: `${Math.max(5, 100 * count / peak)}%`,
                        background: high ? secondaryColor : accentColor,
                        opacity: high ? 0.85 : 0.82,
                      }} />
                    )}
                    {tags[label] && <em>{tags[label]}</em>}
                  </div>
                  <b>{count} 本</b>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ContentPage>
  );
}
