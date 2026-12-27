import { ContentPage } from '../../components/content-page';
import { formatNumber } from '../data';
import { c, passage, Stars } from './common';
import { audience, fourStars, groups, total, variety, village, work } from './yuanqiu-a25.json';

const label = '第四节 · 甲之仙草，乙之毒草';

// 与 P47 用相同的十类标签。员丘的书评全部纳入，每个方面的褒贬各按篇去重，both 是二者的交集。
const plot = groups.find(g => g.name === '剧情')!;
const maxCount = Math.max(...groups.flatMap(g => [g.neg, g.pos]));

function OpinionBar({ count }: { count: number }) {
  return (
    <div className={c.opinionBar}>
      <i style={{ width: 410 * count / maxCount }} />
      <span>{count}</span>
    </div>
  );
}

export function YuanqiuOpinions() {
  return (
    <ContentPage
      label={label}
      title="员丘自己夸过什么，又嫌过什么？"
      lead={<>2023 年 8 月到 2024 年 7 月，员丘一共写了 {formatNumber(total)} 篇书评。我原以为，照前面那十个方面分一分，就能摸清他的口味了。</>}
      closing={(
        <p>
          员丘喜欢看人慢悠悠地过日子，又见不得一件事拖上几十章还没下文。<br />
          他还说过，自己不大喜欢摆烂的男主。这一条，我倒觉得挺好办的。
        </p>
      )}
    >
      <div className={c.readerOpinions} id="reading-yuanqiu-opinions">
        <table className={c.readerChart} aria-label="员丘各方面的书评篇数，既夸又批的书评在两边各计一次">
          <thead>
            <tr>
              <th scope="col">批评（篇）</th>
              <th scope="col">方面</th>
              <th scope="col">夸赞（篇）</th>
              <th scope="col">既夸又批（篇）</th>
            </tr>
          </thead>
          <tbody>
            {groups.map(({ name, neg, pos, both }) => (
              <tr key={name}>
                <td><OpinionBar count={neg} /></td>
                <th scope="row">{name}</th>
                <td><OpinionBar count={pos} /></td>
                <td>{both}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={c.towerReview}>
          <p>员丘夸过剧情的 {plot.pos} 篇书评里，<br />有 <strong>{plot.both} 篇</strong>也挑了剧情的毛病。</p>
          <figure data-review={village.id}>
            <figcaption>《{village.title}》<Stars n={village.stars} /></figcaption>
            <blockquote>
              <p>{passage(village, '慢悠悠的生活状态', '挺吸引人的。')}</p>
              <p>{passage(village, '有些支线开启后', '依旧还没造好。')}</p>
            </blockquote>
          </figure>
        </div>
      </div>
    </ContentPage>
  );
}

export function YuanqiuProtagonists() {
  const books = [
    [work, passage(work, '其实不大喜欢摆烂型', '你干吗还摆烂呢？'), '因为你都穿越了'],
    [variety, passage(variety, '都咸鱼了，还参加节目干嘛？'), '中间过程'],
    [audience, passage(audience, '而且因为男主比较咸鱼'), '但混得很潇洒'],
  ] as const;
  return (
    <ContentPage
      label={label}
      title={`要不要给员丘推《${audience.title}》？`}
      lead="男主穿越了，得了一个能兑换演艺技能的系统，可他压根儿就不想进娱乐圈。只看这个开头，我大概就把这本书划掉了。"
      closing={(
        <p>
          员丘只给过 {fourStars} 本书四星，这本就是其中之一。他喜欢的，偏偏就是男主那股咸鱼劲儿。<br />
          男主太咸鱼了不行，是咸鱼又不够咸鱼了，那也不行。哎，真是个挑剔的书友。
        </p>
      )}
    >
      <div className={c.slackerReviews} id="reading-yuanqiu-heroes">
        {books.map(([book, excerpt, nextLine]) => (
          <figure key={book.id} data-review={book.id}>
            <figcaption>
              <h3>《{book.title}》</h3>
              <Stars n={book.stars} />
              <time dateTime={book.date}>{book.date}</time>
            </figcaption>
            <blockquote>{excerpt.replace(nextLine, '\n' + nextLine)}</blockquote>
          </figure>
        ))}
      </div>
    </ContentPage>
  );
}
