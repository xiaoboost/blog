import { ChapterIntro } from '../../components/chapter-intro';
import { ContentPage } from '../../components/content-page';
import { formatNumber, percentage, total } from '../data';
import { overall } from './catalog';
import { bins, marx, history, selection } from './scores.json';
import styles from './style.jss';

const c = styles.classes;
const above = (score: number) => total(bins.slice(Math.round(score * 10)));
const film = selection.find(book => book.title === '最佳影星')!;
const rated = total(bins);
const examples = ([
  [['汉乡', '电影世界穿梭门'], 3.0],
  [['我的1979', '范进的平凡生活'], 4.0],
  [['超维术士', '天启预报'], 5.0],
  [['这个明星来自地球', '庆余年'], 5.8],
  [['未来天王', '永夜君王'], 6.0],
  [[film.title, '赘婿'], film.score],
  [['大道争锋', '从红月开始'], 7.0],
  [['死人经', '罪恶之城'], 7.6],
  [['宰执天下', '一世之尊'], 8.0],
  [['诡秘之主', '晚明'], 8.8],
] as const).map(([titles, score]) => ({ titles, score, count: above(score) }));

export function RatingsChapter() {
  return (
    <ChapterIntro label="第二节" title="大家都说好看的书呢？">
      <p>
        既然按热度不太好找，那按评分挑呢？<br />
        我去翻翻优书网的高分榜吧。
      </p>
    </ChapterIntro>
  );
}

export function ScoreDistribution() {
  return (
    <ContentPage label="第二节 · 优书网的站内评分" title="6.7 分，算高吗？"
      lead={<>员丘给《最佳影星》打了四星。优书网上有 {film.people} 人给这本书打过分，满分十分，它拿了 {film.score} 分。</>}
      closing={<p>
        我还以为 6.7 分也就刚及格。没想到，能拿到 6.7 分或更高的书，连<strong>五分之一</strong>都不到。<br />
        优书网打分这么严的吗？我倒要看看，顶尖的都是些什么书。
      </p>}>
      <table className={c.distribution} aria-label="各评分门槛对应的书籍数量、占比和同分作品">
        <thead>
          <tr>
            <th scope="col">站内评分</th>
            <th scope="col">能拿到这个分数或更高的书</th>
            <th scope="col">占比</th>
            <th scope="col">正好是这个分数的小说</th>
          </tr>
        </thead>
        <tbody>
          {examples.map(({ titles, score, count }) => (
            <tr key={score} className={score === film.score ? c.highlight : undefined}>
              <th scope="row">{score.toFixed(1)} 分</th>
              <td>
                <div className={c.amount}>
                  <div aria-hidden="true"><i style={{ width: `${100 * count / rated}%` }} /></div>
                  <span>{formatNumber(count)} 本</span>
                </div>
              </td>
              <td>{percentage(count, rated)}</td>
              <td>{titles.map(title => <span key={title}>《{title}》</span>)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ContentPage>
  );
}

export function ReaderQuote({ review, excerpt = false, showLikes = false }: {
  review: Omit<typeof history[number], 'likes'> & { likes?: number; highlight?: string };
  excerpt?: boolean;
  showLikes?: boolean;
}) {
  const { quote, highlight } = review;
  const start = highlight ? quote.indexOf(highlight) : -1;
  return (
    <figure className={c.quote}>
      <figcaption>
        <strong>{review.name}</strong><span aria-label={`${review.stars} 星`}>{'★'.repeat(review.stars)}{'☆'.repeat(5 - review.stars)}</span>
        <time>{review.date}</time>
        {showLikes && review.likes != null && <em>{review.likes} 赞</em>}
      </figcaption>
      <blockquote>
        {highlight && start >= 0
          ? <>{quote.slice(0, start)}<strong>{highlight}</strong>{quote.slice(start + highlight.length)}</>
          : quote}
        {excerpt && '……'}
      </blockquote>
    </figure>
  );
}

export function FirstPlace() {
  return (
    <ContentPage label="第二节 · 优书网的高分榜" title="排在第一的这本书……"
      lead="把优书网上的书按评分从高往低排了排。"
      closing={<p>……我总不能在他书荒的时候，给他推荐一本<strong>《资本论》</strong>吧。</p>}>
      <div className={c.firstPlace}>
        <div className={c.list}>
          <div><span>名次</span><span>书名</span><span>评分</span></div>
          {overall.map(({ id, rank, title, score }) => (
            <div key={id} className={rank === 1 ? c.accent : undefined}>
              <span>{rank}</span><span>{title}</span><b>{score.toFixed(1)}</b>
            </div>
          ))}
        </div>
        <div className={c.comments}>
          <h3>《资本论》<span>卡尔·马克思</span></h3>
          {marx.map(review => <ReaderQuote key={review.name} review={review} />)}
        </div>
      </div>
    </ContentPage>
  );
}
