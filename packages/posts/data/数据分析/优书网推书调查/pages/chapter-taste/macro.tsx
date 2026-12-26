import { ContentPage } from '../../components/content-page';
import { formatNumber } from '../data';
import { c, Quote, starPalette, Stars, StarStrip } from './common';
import { novels, readers, table } from './distributions.json';

const label = '第四节 · 书友和他们的评分';
const chicago = novels.marks[3];
const featuredReaders = readers.marks.slice(0, 5);
const yuanqiu = readers.marks[0];

const huayuPeers = [
  {
    name: '静静的看书',
    overlap: 88,
    huayu: 231,
    coMean: 2.38,
    n: 1837,
    mean: 2.40,
    tag: '二星 48.9%',
    stars: [235, 899, 482, 178, 43],
  },
  {
    name: '万能学姐',
    overlap: 71,
    huayu: 198,
    coMean: 2.04,
    n: 6038,
    mean: 2.05,
    tag: '二星 92.2%',
    stars: [108, 5566, 340, 19, 5],
  },
  {
    name: '5句咯',
    overlap: 70,
    huayu: 269,
    coMean: 2.89,
    n: 1576,
    mean: 2.94,
    tag: '三星 70.2%',
    stars: [32, 246, 1106, 161, 31],
  },
  {
    name: 'coolchobit',
    overlap: 70,
    huayu: 187,
    coMean: 1.90,
    n: 988,
    mean: 2.31,
    tag: '一二星 60.0%',
    stars: [223, 370, 287, 86, 22],
  },
  {
    name: 'cp456',
    overlap: 67,
    huayu: 276,
    coMean: 3.22,
    n: 1522,
    mean: 3.08,
    tag: '三四星 88.0%',
    stars: [13, 169, 1019, 319, 2],
  },
] as const;

const jingjingStar = {
  id: '5b4e14448afe8c475f302bad',
  title: '这个明星来自地球',
  name: '静静的看书',
  stars: 4,
  date: '2018-07-17',
  text: '可能我也被降智打击了吧，其实我觉得还行',
};

function Legend() {
  return (
    <div className={c.legend}>
      {starPalette.map(item => (
        <span key={item.label}>
          <i style={{ background: item.color, opacity: item.opacity }} />{item.label}
        </span>
      ))}
    </div>
  );
}

export function HuayuPeers() {
  return (
    <ContentPage
      label="第四节 · 再找一次同好"
      title="员丘评过的 232 本书，谁跟他重合最多？"
      lead={(
        <>
          在「华娱演员」这个小圈子里，有 3,530 位书友和员丘评过同一本书。我挑出了和他重合最多的五位。<br />
          上回只算两个人都给了三星以上的书，<strong>5句咯</strong> 和 <strong>cp456</strong> 都进了前四。这回连打了几星都没看，怎么又碰见他俩了？
        </>
      )}
      closing={(
        <p>
          翻开各自历年的书单，万能学姐九成给了二星，5句咯 七成给了三星，员丘六成给了一星。放眼整个优书网呢？
        </p>
      )}
    >
      <div className={c.huayuGrid}>
        <div className={c.huayuTable}>
          <Legend />
          <div className={c.huayuHead}>
            <span>书友与圈内评分</span>
            <span>共同评过</span>
            <span>历年全部评分分布</span>
          </div>
          {huayuPeers.map(p => (
            <div key={p.name} className={c.huayuRow}>
              <div>
                <b>{p.name}</b>
                <small>圈内 {p.huayu} 本 · 重合的书平均 {p.coMean.toFixed(2)} 星</small>
              </div>
              <strong>{p.overlap} 本</strong>
              <div>
                <div className={c.huayuMeta}>
                  <span>评过 {formatNumber(p.n)} 本 · 均星 {p.mean.toFixed(2)}</span>
                  <b>{p.tag}</b>
                </div>
                <StarStrip label={p.name} stars={p.stars} />
              </div>
            </div>
          ))}
          <div className={`${c.huayuRow} ${c.huayuRef}`}>
            <div>
              <b>{yuanqiu.name}</b>
              <small>对照：华娱小圈子 232 本</small>
            </div>
            <span>对照</span>
            <div>
              <div className={c.huayuMeta}>
                <span>评过 {formatNumber(yuanqiu.n)} 本 · 均星 {yuanqiu.mean.toFixed(2)}</span>
                <b>一星 {(yuanqiu.stars[0] * 100 / yuanqiu.n).toFixed(1)}%</b>
              </div>
              <StarStrip label={yuanqiu.name} stars={yuanqiu.stars} />
            </div>
          </div>
        </div>

        <div className={c.huayuAside}>
          <h3>重合最多的「静静的看书」</h3>
          <p>
            在华娱小圈子里，他和员丘读重了 <strong>88 本</strong>书（全站共评 205 本），重合度排全站第一。
          </p>
          <p>
            员丘在这个圈子里给了四星的 9 本书，他评过 6 本，<strong>最高也只给了三星</strong>。反倒是第一节见过的<strong>《这个明星来自地球》</strong>，他给了四星：
          </p>
          <Quote review={jingjingStar} size={32} />
          <p className={c.aside}>
            员丘试了两次，第二次也只看到第十八章，给了一星。
          </p>
        </div>
      </div>
    </ContentPage>
  );
}

function Scatter({ books = false }: { books?: boolean }) {
  const marks = books ? novels.marks : featuredReaders;
  const head = books ? '书名' : '书友';
  const unit = books ? ' 人' : ' 本';
  return (
    <div className={c.archGrid} data-taste-chart={books ? 'books' : 'readers'}>
      <div>
        <canvas width={2000} height={1140} role="img" aria-label={books
          ? '2,864 本书的平均星级与评分标准差，圆点大小区分评分人数'
          : '6,563 位书友的平均星级与评分标准差'} />
      </div>
      <div>
        <Legend />
        <div className={c.markHead}>
          <span>{head}</span><span>{books ? '人数' : '历年本数'}</span><span>均星</span><span>标准差</span>
        </div>
        {marks.map(r => {
          const counts = r.stars.map((n, j) => starPalette[j].label + ' ' + formatNumber(n) + unit).join('，');
          return (
            <div key={r.name} className={c.markRow} role="group" aria-label={r.name + '，' + counts}>
              <span>{books ? '《' + r.name + '》' : r.name}</span>
              <span>{formatNumber(r.n)}</span><span>{r.mean.toFixed(2)}</span><span>{r.std.toFixed(2)}</span>
              <StarStrip label={r.name} stars={r.stars} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ReviewerArch() {
  return (
    <ContentPage
      label={label}
      title="五颗星，在每个人手里分量不太一样"
      lead={(
        <>
          把全站给至少 50 本书打过分的 6,563 位书友画在一张图上。越往右，平时给的分越高；越往上，给不同书打的分越分散。<br />
          按平均分排一排，就连华娱重合最多的「静静的看书」，和员丘之间也隔了一千多人。
        </>
      )}
      closing={(
        <p>
          第三节见过的「不可名状者」四分之三给三星；刚才的「万能学姐」九成给二星；「书荒网文救济所」708 本全给五星。<br />
          只靠单向高分或阅读重合，很难绕开打分尺子不同的人。要是把两个人都喜欢、也都<strong>讨厌</strong>的书同时对齐呢？
        </p>
      )}
    >
      <Scatter />
    </ContentPage>
  );
}

export function ThreeNovels() {
  const maxStar = Math.max(...chicago.stars);
  return (
    <ContentPage
      label={label}
      title="喜欢和讨厌刚好一致的四位书友"
      lead={(
        <>
          这回把条件收紧：喜欢的和讨厌的都一致。拿第一节两本娱乐文一筛，全站找到四位和员丘打分一样的书友。<br />
          翻到他们也评过的美娱热书《芝加哥1990》，三位书友给的分还是差得很远。
        </>
      )}
      closing={(
        <p>
          就算拉长书单、扣掉各自的给分高低再算相关性，最接近的前十人给这本打的分也从一星到五星都有。<br />
          看来只对齐星级还是不够——不如先找出全站评分最分散的书，看看大家打一星和五星的理由都有什么。
        </p>
      )}
      note="共评满 30 本的 294 人按皮尔逊相关系数排序（最高 0.48，psikyono1 排第三）；评过《芝加哥1990》的前十人覆盖一至五星。"
    >
      <div className={c.threeGrid}>
        <table className={c.cross}>
          <thead><tr>{['书友', '《最佳影星》', '《这个明星来自地球》', '《芝加哥1990》'].map(t => <th key={t}>{t}</th>)}</tr></thead>
          <tbody>{table.map(r => (
            <tr key={r.name}><th>{r.name}</th>
              {r.stars.map((s, j) => <td key={j}>{s ? <Stars n={s} /> : <span className={c.missing}>无记录</span>}</td>)}
            </tr>
          ))}</tbody>
        </table>
        <div className={c.chicagoPanel}>
          <div className={c.chicagoHead}>
            <b>《{chicago.name}》全部评分</b>
            <span>{formatNumber(chicago.n)} 人 · 均星 {chicago.mean.toFixed(2)}</span>
          </div>
          <div className={c.miniHist} role="img" aria-label={`《${chicago.name}》一至五星占比依次为 ${chicago.stars.map(n => (n * 100 / chicago.n).toFixed(1) + '%').join('、')}`}>
            {chicago.stars.map((n, i) => (
              <div key={starPalette[i].label}>
                <b>{(n * 100 / chicago.n).toFixed(1)}%</b>
                <i style={{ height: Math.round((n / maxStar) * 190), background: starPalette[i].color, opacity: starPalette[i].opacity }} />
                <span>{starPalette[i].label}</span>
                <small>{formatNumber(n)} 人</small>
              </div>
            ))}
          </div>
          <p>
            均星看着是普通的三星出头，一星和五星却几乎一样高，中间几档反倒凹了下去。
          </p>
        </div>
      </div>
    </ContentPage>
  );
}

export function BookPolarization() {
  return (
    <ContentPage
      label={label}
      title="哪些小说的评分最分散？"
      lead={(
        <>
          把至少有 100 位书友打过分的 2,864 本小说也画成一张图。越往右平均星级越高，越往上评分越分散。<br />
          <span className={c.withLink}>
            <span>《芝加哥1990》排在第 15，和平均分只差 0.02 星的《恶魔囚笼》拉开了老远。</span>
            <a href="#reading-polarization" data-atlas-link="">去附录查全部 5,988 本书 ↗</a>
          </span>
        </>
      )}
      closing={<p>排在头两名的《数理之书》和《奇洛李维斯回信》，都有<strong>约八成</strong>的书友选了一星或五星。<br />给这两本书打一星和五星的人，各自写了些什么理由？</p>}
    >
      <Scatter books />
    </ContentPage>
  );
}
