import { ContentPage } from '../../components/content-page';
import { formatNumber } from '../data';
import { bookLabel, books, rankings, spineSize, years } from './ranking';
import styles from './style.jss';

const first = rankings[0].list;
const reviewed = books.filter(book => book.reviewed);

function YearPicker() {
  const c = styles.classes;
  return (
    <div className={c.timeline}>
      <input type="range" min={years[0]} max={years.at(-1)} defaultValue={years[0]} aria-label="拖动年份，切换当年的热度榜" />
      {years.map((year, i) => (
        <button type="button" key={year} aria-pressed={i === 0} data-year={year}>{year}</button>
      ))}
    </div>
  );
}

function Bookcase() {
  const c = styles.classes;
  return (
    <div className={c.case} role="group" aria-label="点书脊查看历年留评人数">
      {first.map((book, i) => (
        <button key={i} type="button" aria-pressed={i === 0} aria-label={bookLabel(book)} data-book={i}>
          <span style={{ fontSize: spineSize(book.title) }}>{book.title}</span>
          <b>{book.rank}</b>
        </button>
      ))}
    </div>
  );
}

function BookDetails() {
  const c = styles.classes;
  const book = first[0];
  const peak = Math.max(...book.people);
  return (
    <div className={c.details}>
      <div aria-live="polite" aria-atomic="true">
        <div data-position="">{years[0]} 年 · 第 {book.rank} 名</div>
        <h3>《{book.title}》</h3>
        <p data-author="">{book.author}</p>
        <p className={c.count}>这一年有 <strong>{formatNumber(book.count)}</strong> 人写过书评</p>
      </div>
      <div className={c.history} role="img" aria-label="历年留评人数">
        {book.people.map((count, i) => (
          <span key={years[i]} title={`${years[i]} 年，${count} 人`} data-current={i === 0} style={{ height: `${100 * count / peak}%` }} />
        ))}
      </div>
      <div className={c.axis}><span>2011</span><span>历年留评人数</span><span>2024</span></div>
    </div>
  );
}

export function AnnualShelf() {
  const c = styles.classes;
  const title = '那一年，大家都在追什么书？';
  return (
    <ContentPage label="第一节 · 每年的热度榜" title={title}
      lead="一本新书才连载几个月，就得跟攒了十几年人气的老书比，多少有点吃亏。不如把这十四年拆开，一年一年看。"
      centered={false}
      note="拖动年份换一排书，点书脊看看这本书历年有多少人写过书评。">
      <div className={c.library} data-annual-shelf="">
        <YearPicker />
        <div className={c.collection}>
          <Bookcase />
          <BookDetails />
        </div>
      </div>
    </ContentPage>
  );
}

export function AnnualLeaders() {
  const c = styles.classes;
  const title = '怎么又是爱潜水的乌贼？';
  const split = Math.ceil(years.length / 2);
  return (
    <ContentPage label="第一节 · 每年排在第一的小说" title={title}
      lead={<>
        从 2018 年到 2020 年，连续三年排在第一的都是《诡秘之主》。<br />
        往前翻了翻才发现，早在 2014 年和 2015 年，乌贼就凭《奥术神座》和《一世之尊》连拿了两年第一。
      </>}
      closing={<div style={{ lineHeight: 1.75 }}>
        <p>再算上 2023 年的《宿命之环》，十四年里，乌贼一个人就拿了<strong>六次第一</strong>。</p>
        <p>拿每年前百去对员丘 2024 年的书单，找到 <strong>{reviewed.length} 本</strong>——19 本是一二星，四星只有<strong>两本</strong>。</p>
      </div>}>
      <div className={c.leaders}>
        {[rankings.slice(0, split), rankings.slice(split)].map(group => (
          <ol key={group[0].year}>
            {group.map(({ year, list: [book] }) => (
              <li key={year} className={book.author === '爱潜水的乌贼' ? c.squid : undefined}>
                <time>{year}</time><strong>{book.title}</strong><span>{book.author}</span>
              </li>
            ))}
          </ol>
        ))}
      </div>
    </ContentPage>
  );
}
