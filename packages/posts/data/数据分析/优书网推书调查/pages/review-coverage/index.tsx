import { Grid } from '@blog/mdx-slide';
import { ContentPage } from '../../components/content-page';
import { accentColor, secondaryColor } from '../constants';
import { community, formatNumber } from '../data';
import styles from './style.jss';

const { coverage, groups, ranked } = community;
const title = `排在《${ranked[0].title}》后面的书`;
const lists = [
  { name: '只评过一两本书的人', books: groups[0].popular, color: secondaryColor },
  { name: '评过至少一百本书的人', books: groups[2].popular, color: accentColor },
  { name: '全站书友', books: ranked.slice(0, 5), color: 'currentColor' },
];

export function ReviewCoverage() {
  const c = styles.classes;
  return (
    <ContentPage label="第一节 · 优书网的热度榜" title={title}
      lead={<>这 {formatNumber(ranked[0].people)} 位书友里，有 {formatNumber(groups[0].popular[0].people)} 位只评过一两本书。其中 {coverage.onlyBook} 位在优书网只评过《{ranked[0].title}》这一本。</>}
      centered={false}
      closing={<div className={c.prompt}>
        <p>前两份书单，打头的都是《{ranked[0].title}》。再往下数四本，就没有重样的了。</p>
        <p>那员丘呢？他在 2024 年评过的小说里，哪一本在全站热度榜上排得最靠前？</p>
      </div>}>
      <Grid columns={3} gap={72} align="center" flex={1}>
        {lists.map(list => (
          <div key={list.name} className={c.ranking}>
            <h3 style={{ borderColor: list.color }}>{list.name}</h3>
            <ol>
              {list.books.map((book, i) => (
                <li key={book.title}>
                  <span style={{ color: list.color }}>{i + 1}</span>
                  <span>{book.title}</span>
                  <span>{formatNumber(book.people)} 人</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </Grid>
    </ContentPage>
  );
}
