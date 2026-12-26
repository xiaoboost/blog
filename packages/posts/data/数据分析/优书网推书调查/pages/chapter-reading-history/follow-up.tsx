import { ContentPage } from '../../components/content-page';
import { passage, Quote } from '../chapter-taste/common';
import { formatNumber, percentage, total } from '../data';
import { exceptions, farmFan, farmNovel, ratings, sample } from './reading.json';
import styles from './style.jss';

const c = styles.classes;
const label = '第五节 · 读者的喜好';
const bands = ['一二星', '三星', '四五星'];
const count = total(ratings.map(r => total(r.bands)));
const matched = total(ratings.map(r => r.followed));
const lessLiked = ratings[1].bands;

// 每篇只计第一项喜恶，保留一至五星等量抽样的原始篇数。
export function OnTheRecord() {
  return (
    <ContentPage
      label={label}
      title="喜欢看种田文，就会喜欢每一本种田文吗？"
      lead={(
        <>
          当然不会。喜欢看种田文，也会嫌某一本书里的人物都像是一个模子刻出来的。<br />
          我从之前的书评里找出 {formatNumber(count)} 篇。书友在评这本书时，顺带说了自己平时喜不喜欢书里的某种题材、人设或写法。
        </>
      )}
      closing={(
        <p>
          一位喜欢末世经营文，却因为不喜欢男女主弃了书。另一位不太喜欢乌贼的写法，却很喜欢他笔下的世界。<br />
          说自己平时不喜欢或无感的 {formatNumber(total(lessLiked))} 篇书评里，有 {lessLiked[2]} 篇给了四五星，接近三成。
        </p>
      )}
    >
      <div className={c.declared} id="reading-preferences">
        <div className={c.shares}>
          <div className={c.legend}>
            <span>平时喜不喜欢这个特点</span>
            <span>给整本书打了几星</span>
            {bands.map(band => <span key={band}><i />{band}</span>)}
            <span>抽样时，一到五星的书评各占两成</span>
          </div>
          {ratings.map(({ label: preference, bands: sizes }) => (
            <div className={c.ratingRow} key={preference}>
              <div>平时{preference}<small>{formatNumber(total(sizes))} 篇</small></div>
              <div className={c.bar}>
                {sizes.map((size, i) => (
                  <span key={bands[i]} style={{ flexGrow: size }}>
                    {percentage(size, total(sizes))}<small>{formatNumber(size)} 篇</small>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className={c.shortPair}>
          <Quote review={exceptions[0]} title size={30} />
          <Quote review={exceptions[1]} title size={30}>
            {passage(exceptions[1], '从个人来讲', '让我叹为观止')}……
          </Quote>
        </div>
      </div>
    </ContentPage>
  );
}

// 从原评发表或最后编辑次日起，取同一书友首次留有正文的另 20 本书。
// 每组取第一本经两次核对、正文明确提到同一特点的书。其余 19 本也可能有这个特点。
function HighShare({ title, high, n }: { title: string; high: number; n: number }) {
  const share = percentage(high, n);
  return (
    <div className={c.highShare}>
      <div>{title}<small>{formatNumber(high)} / {formatNumber(n)}</small><b>{share}</b></div>
      <div aria-hidden="true"><i style={{ width: share }} /></div>
    </div>
  );
}

export function NextTwenty() {
  return (
    <ContentPage
      label={label}
      title="后来再读到喜欢的题材，会更常给高分吗？"
      lead={(
        <>
          刚才那些话，都是读过这本书以后才说的。于是我又往后翻了翻，看看同一位书友接下来评的 20 本书。<br />
          <span data-review={farmFan.id}>书友「{farmFan.name}」说「{passage(farmFan, '我好爱种田文', '我好爱种田文')}」，</span>
          <span data-review={farmNovel.id}>后来给《{farmNovel.title}》打了五星。</span>可另外 19 本，这位书友也全给了四五星。
        </>
      )}
      closing={(
        <p>
          书友说过喜欢的，后来再碰到，确实比平时更常给四五星。说过不喜欢或无感的，给高分的时候就少些。<br />
          这么看，给人推书之前，问问他平时爱看什么，还是挺有用的。他特意说过不喜欢的，我也会尽量避开。
        </p>
      )}
    >
      <div className={c.follow} id="reading-next">
        <h3>把这一本和另外 19 本放在一起比，四五星各占多少？</h3>
        <p>
          前面 {formatNumber(count)} 篇里，去掉说得太笼统的、同一人重复说的和往后凑不齐 20 本的，我整理出 {formatNumber(sample.tracked)} 组，每组 20 本。<br />
          其中有 {matched} 组，书友又提到了同一个特点。比如书友说爱看种田文，我就看他下次提到种田文时，给那本书打了几星。
        </p>
        <div className={c.comparisons}>
          {ratings.map(({ label: preference, followed, firstHigh, otherHigh }) => (
            <div key={preference}>
              <h4>之前说{preference}<small>{followed} 组</small></h4>
              <HighShare title="书评里再提到这个特点的那本" high={firstHigh} n={followed} />
              <HighShare title="同一个人评的另外 19 本" high={otherHigh} n={followed * 19} />
            </div>
          ))}
        </div>
      </div>
    </ContentPage>
  );
}
