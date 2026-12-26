import type { ReactNode } from 'react';
import { ContentPage } from '../../components/content-page';
import { formatNumber } from '../data';
import { novels } from './catalog';
import { ReaderQuote } from './index';
import { contract, editor, neverUpdate } from './stories.json';
import styles from './stories.jss';

const c = styles.classes;

function Story({ book, reviews, children }: {
  book: typeof novels[number];
  reviews: typeof neverUpdate;
  children: ReactNode;
}) {
  return (
    <div className={c.story}>
      <div>
        <h3>《{book.title}》<span>{book.author}</span><b>{book.score.toFixed(1)} 分</b></h3>
        {children}
      </div>
      <div>
        {reviews.map(review => <ReaderQuote key={review.name} review={review} />)}
      </div>
    </div>
  );
}

export function NeverUpdate() {
  const book = novels.find(book => book.id === 271737)!;
  return (
    <ContentPage label="第二节 · 优书网的高分榜" title="还真就不更新了啊？"
      closing={<p>……巧了，我也在找小说。<br />我又去翻了翻排在它前头的那两本书。</p>}>
      <Story book={book} reviews={neverUpdate}>
        <p>2022 年春节，写《无限恐怖》的 Z 大开了本新书，一共就写了 {formatNumber(book.words)} 字。</p>
        <p>翻了翻书评才知道，前一年他在网上遭到匿名指控。为了自证清白，他跟微博打了场漫长的<a href="https://www.infzm.com/contents/244717" target="_blank" rel="noreferrer">官司</a>，想查出发帖人的真实身份，却一路碰壁。</p>
        <p>这本几乎没正文的新书，成了书友们声援他的地方。</p>
      </Story>
    </ContentPage>
  );
}

export function MissingEditor() {
  return (
    <ContentPage label="第二节 · 优书网的高分榜" title="两个月联系不上的责编"
      closing={<p>责编失联、删书风波在 4 月中旬刚刚传开，没过半个月，另一本并列 9.6 分的小说，把更大的矛盾捅了出来。</p>}>
      <Story book={novels.find(book => book.id === 199547)!} reviews={editor}>
        <p>2020 年 3 月，追随在最新一章里把责编写死了。按他的说法，签了约，两个月连责编的 QQ 都加不上，等不来推荐，又没法去别的网站发书。</p>
        {/* 景德四年在 2020 年 3 月 9 日的书评中贴出了这一章。 */}
        <blockquote className={c.passage}>
          “签约后，你不给人家推荐，联系都联系不上，作者签约后还不能去其他地方发自己的作品，这不是等于玩人家吗？”
        </blockquote>
        <p>作者和责编的矛盾由来已久，只是这回彻底暴露了出来。书很快在起点下架，连部分盗版站也跟着同步消失。不少书友涌来打五星，声援这位作者。</p>
      </Story>
    </ContentPage>
  );
}

export function OriginalAuthor() {
  return (
    <ContentPage label="第二节 · 优书网的高分榜" title="「本书交由原作者来创作」"
      closing={<p>
        读到这里，我又看了一眼这条书评的日期。从 2020 年算起，都过去六年了。<br />
        我可不就是滕子京当年说的那个来找书的朋友吗？
      </p>}>
      <Story book={novels.find(book => book.id === 222624)!} reviews={contract}>
        <p>2020 年 4 月底，阅文换帅后流出一份新合同：版权几乎尽归平台，作者仿佛成了免费「枪手」。</p>
        <p>水银术士发了个<a href="https://finance.sina.cn/2020-05-05/detail-iircuyvi1470663.d.html" target="_blank" rel="noreferrer">单章</a>，反讽阅文才是「原作者」。很快单章被删、账号消失，书却还留在站上。</p>
        <blockquote className={c.passage}>“为了感谢资本家们的恩赐，我决定尊重原作者，让原作者来进行后续的创作。”</blockquote>
        <p>几天后，大批作者相约 5 月 5 日停更一天，也就是那年的<a href="https://www.thepaper.cn/newsDetail_forward_7269287" target="_blank" rel="noreferrer">「五五断更节」</a>。</p>
      </Story>
    </ContentPage>
  );
}
