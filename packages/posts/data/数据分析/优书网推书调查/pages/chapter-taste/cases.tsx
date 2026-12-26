import { ContentPage } from '../../components/content-page';
import r from './cases.json';
import { c, passage, Quote } from './common';

const label = '第四节 · 一星和五星的书评';

export function CircleScore() {
  return (
    <ContentPage
      label={label}
      title="《数理之书》和圆周率"
      lead="给《数理之书》打分的 176 位书友里，有 26 位在书评里写了「3.14」。有几位想把优书网上的十分制评分调到这个数。"
      closing={(
        <p>
          3.1 时给五星，3.2 时给一星，不少人根本不是来评书的，而是想把分数对齐 <strong>3.14</strong>，这倒是有点意外。<br />
          我们再来看看排在第二的另一本呢？
        </p>
      )}
    >
      <div className={c.duet}>
        <div className={c.stack}>
          <p>lc523 的这条建议得了 279 个赞。</p>
          <Quote review={r.pi} mark="3.14" size={39} />
          <Quote review={r.digits} size={33} />
        </div>
        <div className={c.stack}>
          <p>两年后，还有人在调这个分。</p>
          <Quote review={r.up} mark="3.1" size={37} />
          <Quote review={r.down} mark="3.2" size={37} />
        </div>
      </div>
    </ContentPage>
  );
}

export function LetterScore() {
  return (
    <ContentPage
      label={label}
      title="《奇洛李维斯回信》的一星和五星"
      lead="有人问「能不能进你的女频榜单」，有人问「今日榜单不能有耽美是什么逻辑？」两位都不看耽美的书友，给分正好相反。"
      closing={(
        <p>
          给千帐夜灯推书，我还能照着「沉默的暗恋终得回应」找。给南风西洲再推本耽美小说，大概就推错了。<br />
          玩梗的和没看书的先放一边，顺着分歧榜继续往下翻，还能看到另一种情况。
        </p>
      )}
    >
      <div className={c.duet}>
        <div className={c.stack}>
          <Quote review={r.skip} size={38} />
          <Quote review={r.offset} mark="5星中和一下" size={29} />
        </div>
        <div className={c.stack}>
          <Quote review={r.night} size={27}>
            <strong>{passage(r.night, '', '没看，打五星中和一下')}</strong>
            {passage(r.night, '，受不了', '———-')}<br />
            <strong>{passage(r.night, '昨晚熬到', '口味了吧')}</strong>
            {passage(r.night, '，爱很纯粹')}
          </Quote>
        </div>
      </div>
    </ContentPage>
  );
}

export function PreviousBook() {
  return (
    <ContentPage
      label={label}
      title="上一本书没写完"
      lead="《星球博物馆》和《芝加哥1990》恰好都收到了 380 个一星。在两本书底下，我都读到了谈作者上一本书没写完的书评。"
      closing={(
        <p>
          要是我担心追到一半又断更，这一星和五星给我的建议倒挺接近。<br />
          可要是两位书友都认认真真看完了书，聊的也是书里的内容呢？再看一本分歧榜上的老书。
        </p>
      )}
    >
      <div className={c.duet}>
        <div className={c.stack}>
          <h3>《星球博物馆》</h3>
          <p className={c.aside}>740 人评分，51.4% 给了一星</p>
          <Quote review={r.planet} mark="等他完结或者太监再说。" size={29} />
          <p className={c.aside}>同月早些时候，青空之上还写过一句「给太监打一分是所有神农应尽的责任。」</p>
        </div>
        <div className={c.stack}>
          <h3>《芝加哥1990》</h3>
          <p className={c.aside}>1,416 人评分，26.8% 给了一星</p>
          <Quote review={r.author} mark="谨慎入坑" size={27} />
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
      lead="《临高启明》写五百个人一起穿越到明末。两位书友谈的都是这群人各有私心，给的却是五星和一星。"
      closing={(
        <p>
          两个人给一本书打了同样的分数，喜欢的地方却各不相同，这很好理解。<br />
          可有时候，两个人说的明明是同一件事，一个觉得这是全书的精髓，另一个却为此给了一星。<br />
          想知道一个人喜欢看什么书，看来还得具体读读他写的书评。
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
