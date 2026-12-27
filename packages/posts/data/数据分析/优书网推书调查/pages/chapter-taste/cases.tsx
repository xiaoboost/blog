import { ContentPage } from '../../components/content-page';
import r from './cases.json';
import { c, Quote } from './common';

const label = '第四节 · 一星和五星的书评';

export function ScoreGames() {
  return (
    <ContentPage
      label={label}
      title="同样是一星和五星，有人在打配合，有人在打架"
      lead="我从这两本书底下各挑了一条一星和一条五星的书评。四条读完，愣是没看出来这两本书讲了什么。"
      closing={(
        <p>
          左边这两位齐心协力，分高了往下拽，低了往上抬，都想把优书网上的评分凑成<strong>圆周率</strong>。<br />
          右边的书评区倒是真吵起来了。可大伙儿争的是，<strong>耽美小说该不该上优书网的热门榜？</strong>
        </p>
      )}
    >
      <div className={c.duet} id="reading-score-games">
        <div className={c.stack}>
          <h3>《{r.down.title}》</h3>
          <Quote review={r.down} mark="3.2" size={38} />
          <Quote review={r.up} mark="3.1" size={38} />
        </div>
        <div className={c.stack}>
          <h3>《{r.womenList.title}》</h3>
          <Quote review={r.womenList} mark="女频榜单" size={38} />
          <Quote review={r.dailyList} mark="今日榜单" size={38} />
        </div>
      </div>
    </ContentPage>
  );
}

export function PreviousBook() {
  return (
    <ContentPage
      label={label}
      title="上一本书太监了，这一本该扣几分？"
      lead="玩梗和吵架的先放一边。顺着分歧榜往下翻，《星球博物馆》和《芝加哥1990》恰好都收到了 380 个一星。"
      closing={(
        <p>
          一个给了一星，一个给了五星。可我要是问他俩「这书现在能追吗」，得到的建议倒差不多，都是<strong>谨慎入坑</strong>。<br />
          那要是两个人看的恰好是同一本书，聊的也是书里的同一件事呢？
        </p>
      )}
    >
      <div className={c.duet} id="reading-previous-book">
        <div className={c.stack}>
          <h3>《星球博物馆》</h3>
          <p className={c.aside}>740 人评分，51.4% 给了一星</p>
          <Quote review={r.planet} mark="等他完结或者太监再说。" size={33} />
        </div>
        <div className={c.stack}>
          <h3>《芝加哥1990》</h3>
          <p className={c.aside}>1,416 人评分，26.8% 给了一星</p>
          <Quote review={r.author} end="可以看出是做了很多考据的。" mark="谨慎入坑" size={33} />
        </div>
      </div>
    </ContentPage>
  );
}

export function FiveHundred() {
  return (
    <ContentPage
      label={label}
      title="《临高启明》里的五百个穿越者"
      lead="五百个人一起穿越到明末，各有各的算盘。有人想大权在握，有人只想吃喝玩乐。这一点，两位书友看得倒挺一致。"
      closing={(
        <p>
          「五毛五分」觉得，正因为这五百个人各怀私心，看他们怎么组织起来才有意思。<br />
          「48K金」看不下去的，是这群人拿当地人的苦难换自己的享乐。<br />
          连打两星的这位，都把自己嫌弃的地方说成了卖点。要给人推书，还得听听他到底在<strong>夸什么、骂什么</strong>。
        </p>
      )}
    >
      <div className={c.lingao} id="reading-lingao">
        <div className={c.duet}>
          <Quote review={r.industry} mark="探讨如何把500废组织成一个政治实体" size={25} />
          <Quote review={r.locals} mark="奴役全人类，服务穿越众" size={25} />
        </div>
        <Quote review={r.detail} mark="然而这也正是本书卖点" size={32} />
      </div>
    </ContentPage>
  );
}
