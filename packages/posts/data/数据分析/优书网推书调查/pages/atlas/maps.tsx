import { Section } from '@blog/mdx-slide';
import { ContentPage } from '../../components/content-page';
import { formatNumber } from '../data';
import sharedStyles from '../shared.jss';
import facts from './facts.json';
import cases from './genre-cases.json';
import { clusterColors, clusterShort, subPalette } from './palette';
import styles from './style.jss';

const c = styles.classes;
const { corpus, yuanqiu, groups, annual } = facts;

export function SpringPrimer() {
  const steps = [
    {
      step: 0,
      title: '斥力 · 互相推开',
      desc: '每本书默认互相推开，免得所有点挤成一团看不清。',
      aria: '步骤一：10 本小说在斥力作用下均匀推开',
    },
    {
      step: 1,
      title: '引力 · 共评牵线',
      desc: '同时读过两本书的书友越多，它们之间的连线就越紧。',
      aria: '步骤二：按共同书友数量在 10 本小说之间连线',
    },
    {
      step: 2,
      title: '自然聚类与命名',
      desc: `读者重合的书聚成小群，再用 65 万条书评整理出的 ${corpus.terms} 个标签命名。`,
      aria: '步骤三：10 本小说在斥力与引力平衡下聚成三个小群并命名',
    },
  ];
  return (
    <ContentPage
      label="第三节 · 给优书网画张地图"
      title="三十秒看懂这张地图怎么长出来的"
      lead="不看分类，也不看作者。我们先挑 10 本书举例，定下两条规则，看它们怎么一步步聚成小群。"
      closing={(
        <p>
          按这样的规则跑下来，读者重合度高的书会自然聚成一团，各看各的书则被推向两边。接下来，我们把全站 <strong>{formatNumber(corpus.books)} 本</strong>至少有 5 条书评的小说一起放进这套规则里。
        </p>
      )}
    >
      <div className={c.primerRow} data-atlas-scene="primer">
        {steps.map((item) => (
          <div key={item.step} className={c.primerStep}>
            <canvas width={1064} height={720} data-primer-step={item.step} aria-label={item.aria} />
            <div className="stepText">
              <b>{item.title}</b>
              <span>{item.desc}</span>
            </div>
          </div>
        ))}
      </div>
    </ContentPage>
  );
}

export function FogToIslands() {
  return (
    <ContentPage
      label="第三节 · 全站阅读版图"
      title="四万多本书，聚成了六个大聚落"
      lead={(
        <span className={c.withLink}>
          <span>{formatNumber(corpus.books)} 本书里，{formatNumber(corpus.positioned)} 本连上了线。只看谁评过哪些书，没用题材分类。员丘会落在哪一块？</span>
          <a id="reading-overview" href="#reading-atlas" data-atlas-link="">去附录逛地图 ↗</a>
        </span>
      )}
    >
      <div className={c.mapGrid} data-atlas-scene="fog">
        <div className={`${c.plotBox} ${c.overviewPlot}`}>
          <canvas width={2080} height={1416} aria-label="共同评论形成的六个大聚落，共 41,534 本小说" />
        </div>
        <div className={c.sidePanel}>
          <div className={c.clusterLegend}>
            {groups.map((g) => (
              <div key={g.id} className="clusterRow">
                <div className="rowTop">
                  <i style={{ background: clusterColors[g.id] }} />
                  <span>{g.name}</span>
                  <b>{formatNumber(g.n)} 本</b>
                </div>
                <div className="rowMeta">
                  <span className="tags">{g.baseline.slice(0, 3).map((item) => item.tag).join(' · ')}</span>
                  <span className="book">代表：《{g.topBooks[0]}》</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ContentPage>
  );
}

export function YuanqiuOnMap() {
  const totalPos = groups.reduce((acc, g) => acc + g.n, 0);
  const yqMapped = yuanqiu.inMap;
  const pct = (n: number, d: number) => `${(100 * n / d).toFixed(1)}%`;

  return (
    <ContentPage
      label="第三节 · 员丘的坐标"
      title="把员丘放回这张地图"
      lead={`员丘 2024 年评过的 ${formatNumber(yuanqiu.total2024)} 本书里，有 ${formatNumber(yqMapped)} 本（${pct(yqMapped, yuanqiu.total2024)}）落在了图上。他几乎全扎在两个聚落里，女主向这块只碰过 1 本。`}
      closing={(
        <p>
          让人意外的是，那些口碑最高的传统老经典他只碰了 45 本，反倒有近一半扎在<strong>「系统修仙与诡异奇幻」</strong>。这是他个人偏食，还是整个优书网这几年都在往那儿涌？
        </p>
      )}
    >
      <div className={c.mapGrid} data-atlas-scene="yuanqiu" data-slide-interactive="">
        <div className={c.plotBox}>
          <canvas width={2080} height={1112} aria-label="员丘 2024 年评过的 1,327 本书与 176 本三星以上书籍在全站地图上的分布" />
        </div>
        <div className={c.sidePanel}>
          <div className={c.tabs} role="group" aria-label="切换员丘书单筛选">
            <button type="button" data-yqmode="all" aria-pressed="true">全部落图 {formatNumber(yqMapped)}</button>
            <button type="button" data-yqmode="ge3" aria-pressed="false">≥3★ {yuanqiu.inMapGe3}</button>
            <button type="button" data-yqmode="four" aria-pressed="false">4★ {yuanqiu.inMapFour}</button>
          </div>
          <div className={c.yqCompare}>
            {groups.map((g) => {
              const yqShare = g.yqAll / yqMapped * 100;
              const siteShare = g.n / totalPos * 100;
              return (
                <div key={g.id}>
                  <header>
                    <span>{clusterShort[g.id]}</span>
                    <b>{g.yqAll} 本 <small>（≥3★ {g.yqGe3} · 四星 {g.yqFour}）</small></b>
                  </header>
                  <div className="track" title={`员丘占比 ${yqShare.toFixed(1)}%，全站占比 ${siteShare.toFixed(1)}%`}>
                    <div className="fill" style={{ width: `${Math.min(100, yqShare * 1.9)}%`, background: clusterColors[g.id] }} />
                    <div className="siteMark" style={{ left: `${Math.min(98, siteShare * 1.9)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: 21 }}>注：彩条为员丘各聚落阅读占比，细竖线为该聚落占全站的比例。</p>
        </div>
      </div>
    </ContentPage>
  );
}

export function TimeMap() {
  return (
    <ContentPage
      label="第三节 · 十四年阅读变迁"
      title="拉动时间轴，看这十四年的潮流变化"
      lead={<>保持每本书的位置不变，<strong className={c.timeHint}>拖动或点选年份</strong>，高亮当年有人写书评的书。</>}
      closing={(
        <p>
          十四年间，热门从传统玄幻依次转向诸天同人、历史文娱，近几年集中在<strong>系统修仙与诡异奇幻</strong>和女主向书单，员丘也正好落在这股潮流里。具体到题材标签上，这十年涨跌有多大？
        </p>
      )}
    >
      <div className={c.timeWrap} data-atlas-scene="timeline" data-slide-interactive="">
        <div className={c.timeTop}>
          <div className={c.timePlot}>
            <canvas width={2080} height={940} aria-label="2011 至 2024 年各年份优书网六个聚落书评热度变化地图" />
          </div>
          <div className={c.sidePanel}>
            <h3 data-year-caption="">2011 年 · 书评热度分布</h3>
            <div className={c.timeBars}>
              {groups.map((g) => (
                <div key={g.id} data-year-bar={g.id}>
                  <span><i style={{ background: clusterColors[g.id] }} />{clusterShort[g.id]}</span>
                  <div className="bar"><em style={{ width: '0%', background: clusterColors[g.id] }} /></div>
                  <b>0.0%</b>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={c.dotTimeline}>
          <input type="range" min={2011} max={2024} defaultValue={2011} aria-label="选择年份查看地图变化" />
          {annual.years.map((yr, i) => (
            <button key={yr} type="button" data-tick={i} aria-pressed={i === 0}>{yr}</button>
          ))}
        </div>
      </div>
    </ContentPage>
  );
}

export function IslandZoomFemale() {
  const g0 = groups[0];
  return (
    <ContentPage
      label="第三节 · 放大一个聚落"
      title="放大这个聚落，里面其实藏着七个世界"
      lead={`员丘在「${g0.name}」这 ${formatNumber(g0.n)} 本书里只评过 1 本。拉近看，里面还有七个小圈子。先留意左下角的「耽美」这一群。`}
    >
      <div className={`${c.zoomGrid} ${c.zoomGridTall}`} data-atlas-scene="zoom-female">
        <div className={`${c.zoomPlot} ${c.zoomPlotTall}`}>
          <canvas width={1860} height={1300} aria-label="女主向与言情耽美聚落内部七个子群的局部放大星图" />
        </div>
        <div className={c.subPanel}>
          <div className={c.parentPin}>
            <div className="pinHead">
              <strong>{g0.name}</strong>
              <span>{formatNumber(g0.n)} 本 · {g0.subs.length} 个子群</span>
            </div>
            <div className="pinSub">
              全聚落常见标签：{g0.baseline.slice(0, 4).map((b) => `${b.tag} ${Math.round(b.pct)}%`).join(' · ')}
            </div>
          </div>
          <div className={`${c.subList} ${c.subListTall}`}>
            {g0.subs.map((sub, idx) => (
              <div key={sub.fid} className="subRow">
                <div className="head">
                  <b className="subName">
                    <i style={{ background: subPalette[idx % subPalette.length] }} />
                    {sub.name}
                  </b>
                  <span>{formatNumber(sub.n)} 本</span>
                </div>
                <div className="diff">
                  <span className="pos">{sub.pos.slice(0, 4).map((t) => t.tag).join(' · ')}</span>
                  <span className="books">《{sub.topBooks[0]}》</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ContentPage>
  );
}

function TagComparison({ item, color }: {
  item: typeof cases.shared[number];
  color: string;
}) {
  return (
    <span className={c.comparison}>
      <span className="track">
        <span style={{ width: `${item.pct}%`, background: color }} />
        <i style={{ left: `${item.site}%` }} />
      </span>
      <span className="numbers">
        <span>{item.hits} / {item.n} 本 · <b>{item.pct.toFixed(1)}%</b></span>
        <span>全站对照 {item.site.toFixed(1)}%</span>
      </span>
    </span>
  );
}

export function SharedReaders() {
  return (
    <ContentPage
      label="第三节 · 不同题材，同一批读者"
      title="捉鬼的和考科举的，怎么凑到了一起？"
      lead="《非职业半仙》写现代捉鬼，《穿到明朝考科举》写穿越明朝。按题材分，一本仙侠，一本历史，却都落在了刚才的耽美小圈子里。"
      closing={(
        <p>
          要是你正到处找耽美文看，主角是去捉鬼，还是去考科举，或许就没那么要紧了。<br />
          <strong>同一批书友反复在两边留下书评</strong>，也就把这些仙侠和历史小说拉到了一起。
        </p>
      )}
    >
      <div id="reading-shared" className={c.caseGrid} data-atlas-scene="shared-readers">
        <canvas width={1872} height={1144} aria-label="女主向聚落局部，点亮带耽美标签的仙侠与历史小说，标出两本有共同读者的书" />
        <div className={c.casePanel}>
          <div className={c.pairCount}>
            <strong>{cases.co} 位书友</strong> 两本都评过
            <p>其中有 <b>{cases.repeatBoth} 位</b>还评过别的耽美仙侠，也评过别的耽美历史文。</p>
          </div>
          <h3>整个女主向聚落里，多少书带「耽美」标签？</h3>
          {cases.shared.map((item, i) => {
            const color = clusterColors[i === 0 ? 2 : 1];
            return (
              <div key={i} className={c.caseRow}>
                <span className="name"><i style={{ background: color }} />{i === 0 ? '仙侠' : '历史'}</span>
                <TagComparison item={item} color={color} />
              </div>
            );
          })}
          <p>在这个聚落里，两类耽美文各评过至少两本的书友，共有 {cases.repeat} 位。</p>
          <p className={c.caseNote}>竖线为全站同年、相近热度的同题材对照。两种题材兼有的书不计入。</p>
        </div>
      </div>
    </ContentPage>
  );
}

export function SplitGenre() {
  const { comparison } = cases;
  return (
    <ContentPage
      label="第三节 · 同一题材，不同的读者"
      title="同样叫「仙侠」，却散在了六个聚落里"
      lead={(
        <>
          《魔道祖师》和《最强弃少》都是仙侠，恰好各有 {comparison.readers} 位书友评过，书评的中位年份也都是 {comparison.year} 年。<br />
          评过《非职业半仙》的 {comparison.anchor} 人里，<strong>{comparison.modao} 人</strong>也评过同属耽美的《魔道祖师》，却只有 <strong>{comparison.qishao} 人</strong>评过同写现代修真的《最强弃少》。
        </>
      )}
      leadClassName={c.caseLead}
      closing={(
        <p>
          有人专挑后宫，有人一见「后宫」两个字就把书关了。两拨人都爱看仙侠，书单却可能没几本重样。<br />
          所以，当一个人告诉你，他喜欢看仙侠小说的时候，<strong>你到底知道了多少关于他的事情？</strong>
        </p>
      )}
    >
      <div id="reading-split" className={c.caseGrid} data-atlas-scene="split-genre">
        <canvas width={1872} height={1144} aria-label="六个聚落里的仙侠小说，点右侧各行可单独高亮带对应标签的仙侠" />
        <div className={c.casePanel}>
          <div className={c.caseHeader}>
            <h3>六个聚落里的 {formatNumber(cases.all)} 本仙侠</h3>
            <button type="button" data-genre="-1" aria-pressed="true">看全部仙侠</button>
          </div>
          {cases.slices.map((item) => (
            <button key={item.gid} className={c.caseRow} type="button" data-genre={item.gid} aria-pressed="false">
              <span className="name">
                <i style={{ background: clusterColors[item.gid] }} />{groups[item.gid].name}
                <strong>「{item.tag}」</strong>
              </span>
              <TagComparison item={item} color={clusterColors[item.gid]} />
            </button>
          ))}
          <p>点一行，只点亮这群中带对应标签的仙侠。竖线表示同年、评论量相近的全站仙侠中，这个标签的占比。</p>
        </div>
      </div>
    </ContentPage>
  );
}

export function IslandZoomYuanqiu() {
  const g3 = groups[3];
  const film = g3.subs.find((sub) => sub.name.startsWith('华娱演员'))!;
  const lowPct = (100 * film.yqLow / film.yqAll).toFixed(1);
  return (
    <ContentPage
      label="第三节 · 放大员丘的老巢"
      title="进了最常逛的圈子，还是有八成踩雷"
      lead={(
        <>
          好在，员丘留给我们的线索，远比一句「我喜欢看仙侠」详细得多。按六个大聚落来看，员丘评得最多的是「系统修仙与诡异奇幻」。<br />
          可要是把地图上的 40 个小圈子挨个排一遍，他最常去的地方，倒是「华娱演员」。
        </>
      )}
      closing={(
        <>
          <p>他在这里评了 {film.yqAll} 本书，给了 {film.yqFour} 个四星，并列最多。可其中也有 <strong>{film.yqLow} 本只拿到一二星（{lowPct}%）</strong>。</p>
          <p>看来，知道一个人平时看什么书，离知道他觉得什么书好看，还差得挺远。</p>
        </>
      )}
    >
      <div className={c.zoomGrid} data-atlas-scene="zoom-yuanqiu">
        <div className={c.zoomPlot}>
          <canvas width={1780} height={1050} aria-label="历史、都市与文娱聚落局部放大图，标出员丘的三星以上与一二星书" />
        </div>
        <div className={c.subPanel}>
          <div className={c.parentPin}>
            <strong>图例</strong>
            亮青点 = 员丘 ≥3★（{g3.yqGe3} 本） · 暗红点 = 员丘 1–2★（{g3.yqLow} 本）
          </div>
          <div className={c.subList}>
            {g3.subs.map((sub) => {
              const lowPct = sub.yqAll ? Math.round(100 * sub.yqLow / sub.yqAll) : 0;
              return (
                <div key={sub.fid} className="subRow" data-featured={sub === film}>
                  <div className="head">
                    <b>{sub.name}</b>
                    <span>员丘 {sub.yqAll} 本（四星 {sub.yqFour} · 低分 {lowPct}%）</span>
                  </div>
                  <div className="diff">
                    <span className="pos">{sub.pos.slice(0, 3).map((t) => t.tag).join(' · ')}</span>
                    <span className="books">{sub.topBooks.slice(0, 2).map((t) => `《${t}》`).join(' ')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ContentPage>
  );
}

export function FullAtlas() {
  return (
    <Section id="reading-atlas" chapter title="附录 · 优书网阅读地图" className={sharedStyles.classes.page}>
      <div className={c.fullStage} data-atlas-scene="full" data-slide-interactive="">
        <canvas width={3840} height={2160} aria-label="全幅可缩放交互地图，支持逐层查看聚落、子群与单书连线" />
        <div className={c.edgePills} data-edges="" />

        <div className={c.fullTopBar}>
          <div className={c.fullSearch}>
            <input type="search" data-search="" placeholder="搜 41,760 本书名或作者…" aria-label="在全站 41,760 本书中搜索书名或作者" />
            <div className={c.searchDropdown} data-search-results="" hidden />
          </div>
          <div className={c.fullActions}>
            <button type="button" data-action="clear" disabled>取消选择</button>
            <button type="button" data-action="reset">复位</button>
          </div>
        </div>

        <div className={c.fullHint} data-map-hint="">滚轮缩放 · 拖拽平移 · 单击选中聚落、子群或书目</div>

        <aside className={c.fullInspector} data-inspector="">
          <header>
            <h3>优书网 41,760 本书</h3>
          </header>
        </aside>
      </div>
    </Section>
  );
}
