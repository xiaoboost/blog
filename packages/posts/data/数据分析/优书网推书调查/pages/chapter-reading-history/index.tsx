import { ChapterIntro } from '../../components/chapter-intro';
import { ContentPage } from '../../components/content-page';
import { passage, Quote } from '../chapter-taste/common';
import { formatNumber, total } from '../data';
import { again, dawn, fields, pair, reactions, sample, witch } from './reading.json';
import styles from './style.jss';

export { NextTwenty, OnTheRecord } from './follow-up';
export { Prodigies, SecondThoughts, SweetStories, YuanqiuAgain } from './reasons';

const c = styles.classes;
const rereading = '第五节 · 重读';
const reasons = '第五节 · 喜欢的理由';

export function ReadingHistoryChapter() {
  return (
    <ChapterIntro label="第五节" title="你说的喜欢，真是你喜欢的吗？">
      <p id="reading-history">员丘嘴上说「不大喜欢摆烂型的男主」，转身却给一个咸鱼男主打了四星。</p>
      <p>读者喜欢上一本书，跟喜欢上一个人其实差不多。</p>
      <p>喜欢的时候未必有什么理由，喜欢上了以后，倒是能给自己找出一万个理由来。</p>
      <p>那照着一个人自己说出来的喜恶，真能替他挑到下一本好书吗？</p>
    </ChapterIntro>
  );
}

export function ThreeRereads() {
  const [more, still, memory] = again;
  return (
    <ContentPage
      label={rereading}
      title="重读《隐杀》，他们都给了五星"
      lead="先不说下一本了。要是把以前喜欢的小说翻出来，重新读一遍呢？"
      closing={(
        <p>
          一个越看越喜欢，一个还是跟当年一样喜欢，还有一个已经看不下去了。<br />
          要是最后这位书友找我推书，我该参考他读初中时的喜好，还是大学毕业以后的？
        </p>
      )}
    >
      <div className={c.rereads}>
        <Quote review={more} />
        <Quote review={still} />
        <Quote review={memory}>
          <p>{passage(memory, '', '发现自己看不下去')}……</p>
          <p>{passage(memory, '由于是童年回忆')}</p>
        </Quote>
      </div>
    </ContentPage>
  );
}

const compared = total(reactions.map(row => total(row.then)));
const unfinished = reactions.find(r => r.first === '读不下去')!;
const liked = reactions.findIndex(r => r.first === '喜欢');

export function ReadAgain() {
  return (
    <ContentPage
      label={rereading}
      title="一本书看不下去，你会再试几次？"
      lead={`前面那 46 万多篇书评，去掉极短评后，我找到了 ${formatNumber(sample.reread)} 篇提到自己又翻开了同一本书。其中 ${formatNumber(compared)} 篇写了前后的感受。`}
      closing={(
        <p>
          头一回没读下去的 {total(unfinished.then)} 篇里，有 {unfinished.then[liked]} 篇说后来喜欢上了。<br />
          要是这位书友第二次放下《尘缘》时来找我推书，我大概怎么也想不到，还能给他推《尘缘》。
        </p>
      )}
    >
      <div className={c.revisit} id="reading-again">
        <table className={c.reactions} aria-label="同一本书，初读和再读的感受，按书评篇数统计">
          <thead>
            <tr>
              <td />
              <th scope="colgroup" colSpan={reactions.length}>后来再读（篇）</th>
            </tr>
            <tr>
              <th scope="col">头一回</th>
              {reactions.map(({ first }) => <th scope="col" key={first}>{first}</th>)}
            </tr>
          </thead>
          <tbody>
            {reactions.map(({ first, then }) => (
              <tr key={first}>
                <th scope="row">{first}<small>{total(then)} 篇</small></th>
                {then.map((n, i) => (
                  <td key={reactions[i].first} className={first === unfinished.first && i === liked ? c.wonOver : undefined}>{n}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className={c.pair}>
          <Quote review={pair[0]} title size={31}>
            ……{passage(pair[0], '我每次被高评价吸引')}
          </Quote>
          <Quote review={pair[1]} title size={31} />
        </div>
      </div>
    </ContentPage>
  );
}

export function Farming() {
  return (
    <ContentPage
      label={reasons}
      title="「这本书我还真研究过我为什么喜欢看」"
      lead="换个年纪、换个心境，重读的感受不一样，这倒还好理解。可要是趁他正喜欢的时候，问问他到底喜欢这本书哪儿呢？"
      closing={(
        <p data-review={dawn.id}>
          第二天，他给《{dawn.title}》打了三星，嫌「{passage(dawn, '所有角色都一个模板出来的', '一个模板出来的')}」。<br />
          要是他当初跟我说，自己挺爱看种田文的，我大概还真会给他推《{dawn.title}》。
        </p>
      )}
    >
      <div className={c.years} id="reading-farming">
        <Quote review={witch} title size={31}>
          <p>{passage(witch, '我真的喜欢的书', '一眼真看不出来。')}……</p>
          <p>{passage(witch, '重要的应该是作者的写法')}</p>
        </Quote>
        <Quote review={fields} title size={31}>
          <p>{passage(fields, '说实话，这本书因为', '看的很舒服。')}……</p>
          <p>{passage(fields, '简单说，同样是种田', '少遭人反感。')}</p>
        </Quote>
      </div>
    </ContentPage>
  );
}
