import { ContentPage } from '../../components/content-page';
import { formatNumber } from '../data';
import { novels } from './catalog';
import styles from './book-list.jss';

export function HighScores() {
  const c = styles.classes;
  return (
    <ContentPage label="第二节 · 优书网的高分榜" title="那就只看网文吧"
      lead="把《资本论》《西游记》这些书先搁到一边。这回只看网文，至少得有 50 位书友打过分。"
      closing={<p>……我怎么觉得，这里头有本书不太对劲？</p>}>
      <table className={c.table} aria-label="优书网评分最高的十本网文">
        <thead>
          <tr>
            <th scope="col">名次</th><th scope="col">书名</th><th scope="col">作者</th>
            <th scope="col">字数</th><th scope="col">评分人数</th><th scope="col">站内评分</th>
          </tr>
        </thead>
        <tbody>
          {novels.map(book => (
            <tr key={book.id} className={book.title === '我，永不更新' ? c.focus : undefined}>
              <td>{book.rank}</td>
              <th scope="row">{book.title}</th>
              <td>{book.author}</td>
              <td>{formatNumber(book.words)} 字</td>
              <td>{formatNumber(book.votes)} 人</td>
              <td>{book.score.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ContentPage>
  );
}
