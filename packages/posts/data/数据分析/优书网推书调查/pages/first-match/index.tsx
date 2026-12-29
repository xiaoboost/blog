import { Center } from '@blog/mdx-slide';
import { ContentPage } from '../../components/content-page';
import { community, formatNumber } from '../data';
import styles from './style.jss';

const { ranked, firstQuote, matches } = community;
const first = matches[0];
const fourStars = matches.find(book => book.stars === 4)!;

function RankedBooks() {
  const c = styles.classes;
  const half = Math.ceil(ranked.length / 2);
  return (
    <div className={c.library} role="radiogroup" aria-label="全站热度榜，按留评人数排列，选择书脊查看书名">
      <div className={c.shelf}>
        {[0, half].map(start => (
          <div key={start}>
            {ranked.slice(start, start + half).map((book, i) => {
              const index = start + i + 1;
              const label = `第 ${index} 本　《${book.title}》　${formatNumber(book.people)} 人留评`;
              return (
                <label key={index}>
                  <input type="radio" name="yousuu-book" className={index === first.rank ? c.hit : undefined} aria-label={label} />
                  <span>{label}</span>
                </label>
              );
            })}
          </div>
        ))}
      </div>
      <div className={c.caption}>
        <span>第 1 本　《{ranked[0].title}》</span>
        <span>点一下书脊，可以看到书名和留评人数。</span>
        <strong>第 {first.rank} 本</strong>
      </div>
    </div>
  );
}

function Stars({ value }: { value: number }) {
  return <span className={styles.classes.stars} aria-label={`${value} 星`}>{'★'.repeat(value)}{'☆'.repeat(5 - value)}</span>;
}

type Review = typeof matches[number];

function ReviewHeading({ book, people }: { book: Review; people?: number }) {
  return (
    <figcaption>
      <h3>《{book.title}》</h3>
      {people != null && <span>{formatNumber(people)} 人留评</span>}
      <span>员丘</span>
      <Stars value={book.stars} />
      <time dateTime={book.date}>{book.date}</time>
    </figcaption>
  );
}

export function FirstMatch() {
  const c = styles.classes;
  const title = `翻到第 ${first.rank} 本，才碰见员丘`;
  return (
    <ContentPage label="第一节 · 顺着全站热度榜往下翻" title={title}
      centered={false}
      closing={<>
        <p>排在前面的 {first.rank - 1} 本，员丘在 2024 年一本都没评过。好不容易碰上一本，他还只给了一星。</p>
        <p>可有些书当年红得很，搁在十四年的总榜上，未必排得靠前。换成年榜呢？</p>
      </>}>
      <RankedBooks />
      <Center flex={1}>
        <figure className={`${c.review} ${c.match}`}>
          <ReviewHeading book={first} people={ranked[first.rank - 1].people} />
          <blockquote>
            <p>{firstQuote[0]}</p>
            <p>……{firstQuote[1]}</p>
          </blockquote>
        </figure>
      </Center>
    </ContentPage>
  );
}

export function FirstFourStars() {
  const c = styles.classes;
  const title = `翻到第 ${fourStars.rank} 本，终于有了个四星`;
  return (
    <ContentPage label="第一节 · 再翻回全站热度榜" title={title}
      lead={`两本四星里人气更高的《${fourStars.title}》（2017 年第 56 名），放回全站总榜正好排第 ${fourStars.rank} 本，也是总榜上头一个四星。`}
      closing={<p>看来，光挑最热门的小说，想找一本合员丘胃口的还真不太容易。</p>}>
      <div className={c.popular}>
        <table aria-label="员丘评过的小说，按全站热度排名">
          <thead>
            <tr><th>热度排名</th><th>书名</th><th>员丘的评分</th></tr>
          </thead>
          <tbody>
            {matches.map(book => (
              <tr key={book.title} className={book === fourStars ? c.featured : undefined}>
                <td>{book.rank}</td>
                <td>{book.title}</td>
                <td><Stars value={book.stars} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <figure className={c.review}>
          <ReviewHeading book={fourStars} />
          <blockquote>{fourStars.quote}</blockquote>
        </figure>
      </div>
    </ContentPage>
  );
}
