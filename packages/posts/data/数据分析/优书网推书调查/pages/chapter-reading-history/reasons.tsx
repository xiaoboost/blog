import { ContentPage } from '../../components/content-page';
import { passage, Quote } from '../chapter-taste/common';
import { change } from '../chapter-taste/cases.json';
import { actor, league, prodigy, rapper, ratings, ringo, sample, sect, sisters } from './reading.json';
import styles from './style.jss';

const c = styles.classes;
const label = '第五节 · 不喜欢的理由';

export function SecondThoughts() {
  return (
    <ContentPage
      label={label}
      title="「我从这个角度喷这本书没喷到点子上」"
      lead="大方向上确实有用，但具体到「讨厌一本书哪里」，读者自己有时也会说偏。结城林檎嫌《游戏王》同人旁白太多，酒安嫌 LOL 小说总说「抽象话」，后来都改了口。"
      closing={(
        <p>
          我想，就算作者听了林檎的，把旁白全删了，他看主角这么赢牌，大概还是会觉得别扭。<br />
          连具体讨厌一本书哪里都可能归错因，那一个人觉得自己「不喜欢这一类小说」，又是怎么来的呢？
        </p>
      )}
    >
      <div className={`${c.columns} ${c.reasons}`} id="reading-reasons">
        <div>
          <h3>《{ringo.title}》</h3>
          <Quote review={ringo} size={31}>
            <p>……{passage(ringo, '这本书的旁白介绍太多了。', '旁白介绍太多了。')}</p>
            <p>
              {passage(ringo, '后来我又翻了一翻', '游戏王原作是热血少年漫')}……
              {passage(ringo, '而这本书的主角则是', '更加接近青年漫的主角')}……
            </p>
            <p>
              {passage(ringo, '而作者让这个网文主角', '赢了又赢')}……
              {passage(ringo, '反手嘲讽一波', '燃味被你丢到哪里去了。')}
            </p>
          </Quote>
        </div>
        <div>
          <h3>《{league.title}》</h3>
          <Quote review={league} size={31}>
            <p>{passage(league, '', '抽象话的LOL小说吗？')}</p>
            <p>{passage(league, 'PS：')}</p>
          </Quote>
        </div>
      </div>
    </ContentPage>
  );
}

export function Prodigies() {
  const [cook, chess, tiger] = prodigy;
  return (
    <ContentPage
      label={label}
      title="我是怎么知道自己不喜欢这类小说的？"
      lead={(
        <>
          我是因为不喜欢这类小说，才弃了那几本书？<br />
          还是因为那几本书都没看下去，才觉得自己不喜欢这类小说？
        </>
      )}
      closing={<p>绕了两年弯路才发现，她讨厌的压根不是「神童」，而是「装x」。这样的事，在书评区里并不罕见。</p>}
    >
      <div className={`${c.years} ${c.prodigy}`} id="reading-prodigy">
        <Quote review={cook} title size={33}>
          {passage(cook, '男主不太讨喜', '流行的套路……')}{passage(cook, '看到入v弃了。', '看到入v弃了。')}
        </Quote>
        <Quote review={chess} title size={33}>
          {passage(chess, '一岁不到的小孩', '谁能天生识字啊？？？')}
        </Quote>
        <Quote review={tiger} title size={33}>
          {passage(tiger, '以及这本美美追平')}
        </Quote>
      </div>
    </ContentPage>
  );
}

export function SweetStories() {
  return (
    <ContentPage
      label={label}
      title="「我个人以前是不怎么喜欢甜文宠文的」"
      lead="书里有个自己不喜欢的地方，别处写得好，给个四五星，这很好理解。可有些书友，偏偏就喜欢上了那个地方。"
      closing={(
        <p>
          假如柴柒染当初跟我说，她不大爱看甜宠文，我大概就把《清穿日常》从书单里划掉了。<br />
          要是她把《庶得容易》的书评发给我，说想再找本差不多的，我想我会给她推《清穿日常》。
        </p>
      )}
    >
      <div className={c.columns} id="reading-sweet">
        <div>
          <h3>《{sect.title}》</h3>
          <Quote review={sect}>
            {passage(sect, '反复提及主角未来会很牛')}
          </Quote>
          <p className={c.aside}>
            前面那 {ratings[1].bands[2]} 篇说平时不喜欢或无感，却给了四五星的书评里，我找到了 {sample.praised} 篇像这样专门夸这一点的。
          </p>
        </div>
        <div>
          <h3>《{change.title}》</h3>
          <Quote review={change}>
            {passage(change, '我个人以前', '水准太次。')}
          </Quote>
          <p className={c.aside} data-review={sisters.id}>
            同一天，柴柒染还给《{sisters.title}》打了五星。一本写姐妹们在家里过日子，一本写四爷和李薇的日常。
            她说两本书都写得「平和似水」，还有许多好吃的东西。
          </p>
        </div>
      </div>
    </ContentPage>
  );
}

export function YuanqiuAgain() {
  return (
    <ContentPage
      label="第五节 · 给员丘推书"
      title="那员丘呢？"
      lead="回过头再看第一节见过的这两篇书评——写的都是娱乐文，前后只隔了 18 天。"
      closing={(
        <p>
          一边嫌男主太作、顺带说「欣赏不来嘻哈」；另一边打动他的，是小演员一步步往上爬的真实劲儿。<br />
          要是有一本书，恰好把这两样凑到了一起呢？
        </p>
      )}
    >
      <div className={c.columns} id="reading-actor">
        <div>
          <h3>《{rapper.title}》</h3>
          <Quote review={rapper}>
            <p>{passage(rapper, '弃书理由', '看着都很作。')}……</p>
            <p>{passage(rapper, '男主参加的第二个节目', '真欣赏不来这个东西。')}</p>
          </Quote>
        </div>
        <div>
          <h3>《{actor.title}》</h3>
          <Quote review={actor}>
            <p>{passage(actor, '男主已经主演过', '很多时候选角都需要拼尽全力。')}</p>
            <p>{passage(actor, '现在很多娱乐文', '但也很真实。')}</p>
          </Quote>
        </div>
      </div>
    </ContentPage>
  );
}
