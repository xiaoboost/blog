import { useFontText } from '@blog/context/runtime';
import { Background, Section } from '@blog/mdx-slide';
import { PrimaryTitleFont } from '@blog/styles';
import { ChapterIntro } from '../../components/chapter-intro';
import sharedStyles from '../shared.jss';
import { community, formatNumber } from '../data';
import { author as recommendation } from '../chapter-taste/cases.json';
import { novels } from '../chapter-taste/distributions.json';
import { total } from '../chapter-taste/yuanqiu-a25.json';
import chicago from './chicago.jpg';
import styles from './style.jss';

const c = styles.classes;
const { title } = recommendation;
const rank = community.ranked.findIndex(book => book.title === title) + 1;
const score = 5.6;
const { stars } = novels.marks.find(book => book.name === title)!;

export function AfterwordChapter() {
  return (
    <ChapterIntro label="尾声" title="给他推一本书吧">
      <p id="reading-afterword">读到员丘写的那句「爬得很辛苦，但也很真实」，我又想起了《{title}》。</p>
      <p>还记得前面那三位书友吗？刚才这两本书，他们给的分都跟员丘一模一样。</p>
      <p>可轮到这一本，一个给了一星，一个给了二星，还有一个给了四星。</p>
      <p>员丘说他欣赏不来嘻哈，这本书的男主偏偏是个说唱歌手。</p>
      <p>可这个没什么背景的年轻人，在美国娱乐圈里一步步往上爬，也爬得挺辛苦。</p>
      <p>要不，我就给员丘推这本试试？</p>
    </ChapterIntro>
  );
}

export function Recommendation() {
  const heading = `员丘，《${title}》看过吗？`;
  const signoff = '书荒时还是可以看看的。';
  useFontText(PrimaryTitleFont.fontFamily, heading, signoff);
  return (
    <Section id="reading-recommendation" title={heading} className={sharedStyles.classes.page}>
      <div className={c.spread}>
        <header className={c.cover}>
          <Background src={chicago} />
          <h2>员丘，<strong>《{title}》</strong>看过吗？</h2>
        </header>
        <article className={c.letter}>
          <p>
            这本书在优书网上挺有名的，全站第 {rank} 名，早就完结了，不用担心断更。<br />
            我翻了下你写的 {formatNumber(total)} 篇书评，没有找到它。我想你可能还没看过这本书。
          </p>
          <p>
            这本书写的是九十年代的美国娱乐圈。男主从一个没什么名气的说唱歌手做起，后来也拍起了电影。除了唱歌、拍戏，书里还写了不少他跟经纪人、唱片公司打交道的事。
          </p>
          <p>
            站内评分只有 {score.toFixed(1)} 分，不算高。翻了翻书评，评价还挺两极分化的。<br />
            {stars[4]} 个人给了五星，{stars[0]} 个人给了一星。喜欢的人是真喜欢，讨厌的人也是真讨厌。
          </p>
          <p data-review="6214d7d30b513e1b7e1a7247">
            有位书友给了一星，嫌男主过得太憋屈。歌是自己写的，钱也是自己出的，拍个 MV，<br />
            连用哪个女演员都做不了主。他这么一说，我反而觉得这地方写得挺真实的。
          </p>
          <p>
            我记得你挺喜欢《最佳影星》的。你说，男主都主演过好几部电影了，有时候为了争个角色，还得拼尽全力。<br />
            我想，你没准会喜欢这本书里写的那些事。
          </p>
          <p data-review="5fae9b53f53d24263c5f5b88">
            就是开头有不少嘻哈的内容，你可能不太喜欢。<br />
            有个书友叫「屋里的阳光」，头一回看也对说唱没什么兴趣，给了三星。<br />
            后来书荒了，看到有人推这本书，又捡起来试了试。<br />
            然后他就把三星改成了五星。
          </p>
          <footer className={c.signoff}>
            <p>要不，你也试试？</p>
            <p>{signoff}</p>
          </footer>
        </article>
      </div>
    </Section>
  );
}
