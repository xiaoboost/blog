import { Section } from '@blog/mdx-slide';
import { ContentPage } from '../../components/content-page';
import { formatNumber } from '../data';
import sharedStyles from '../shared.jss';
import facts from './facts.json';
import cases from './genre-cases.json';
import { clusterColors, clusterShort } from './palette';
import styles from './style.jss';

const c = styles.classes;
const { corpus, yuanqiu, groups, annual } = facts;
const mappedBooks = groups.reduce((sum, group) => sum + group.n, 0);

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
      desc: `读者重合的书聚成小群，再用 ${Math.round(corpus.sampledReviews / 10000)} 万条书评整理出的 ${corpus.terms} 个标签命名。`,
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
          <span>{formatNumber(corpus.books)} 本书里，有 {formatNumber(mappedBooks)} 本落在这六个聚落里。只看谁评过哪些书，同一个作者写的小说会挤在一起吗？</span>
          <a id="reading-overview" href="#reading-atlas" data-atlas-link="">去附录逛地图 ↗</a>
        </span>
      )}
    >
      <div className={c.mapGrid} data-atlas-scene="fog">
        <div className={`${c.plotBox} ${c.overviewPlot}`}>
          <canvas width={2080} height={1416} aria-label={`共同评论形成的六个大聚落，共 ${formatNumber(mappedBooks)} 本小说`} />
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
                  <span className="book">代表：《{g.topBook}》</span>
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
  const yqMapped = yuanqiu.inMap;
  const subCount = groups.reduce((sum, group) => sum + group.subs.length, 0);

  return (
    <ContentPage
      label="第三节 · 员丘的坐标"
      title="这两天员丘逛得挺远，平时呢？"
      lead={`员丘 2024 年评过的 ${formatNumber(yuanqiu.total2024)} 本书里，有 ${formatNumber(yqMapped)} 本在图上。女主向那 ${formatNumber(groups[0].n)} 本书里，他只评过那一本宝可梦同人。`}
      closing={(
        <p>
          光是绿色的「系统修仙与诡异奇幻」就占了将近一半。我都打算上那儿给他挑书了。<br />
          可把六个聚落拆成 {subCount} 个小圈子，按员丘评过的书从多到少一排，头一名却在<strong>橙色的「历史、都市与文娱」</strong>里。
        </p>
      )}
    >
      <div id="reading-yuanqiu-map" className={c.mapGrid} data-atlas-scene="yuanqiu" data-slide-interactive="">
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
              const siteShare = g.n / mappedBooks * 100;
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
          <p style={{ fontSize: 21 }}>彩条是各聚落在员丘书单里的占比，竖线是它们在全图的占比。</p>
        </div>
      </div>
    </ContentPage>
  );
}

export function TimeMap() {
  // 按时间轴的书评年份分组，只看六个聚落。每个时期内按 createrId 去重。
  const { lateReaders, bothPeriods, greenEarly, greenLate } = cases.readerOverlap;
  const share = (n: number) => `${(100 * n / bothPeriods).toFixed(1)}%`;
  return (
    <ContentPage
      label="第三节 · 十四年阅读变迁"
      title="从传统玄幻到系统修仙，老书友也跟过去了吗？"
      lead={<><strong className={c.timeHint}>拖动或点选年份</strong>，当年有人评过的书就会亮起来。右边是各聚落占当年书评的比例，2024 年只统计到 7 月。</>}
      closing={(
        <p>
          2021–24 年，给图上的书写过书评的 {formatNumber(lateReaders)} 人里，只有 <strong>{formatNumber(bothPeriods)} 人</strong>在 2015–17 年也写过。<br />
          这 {formatNumber(bothPeriods)} 位老书友里，早先只有 <strong>{share(greenEarly)}</strong> 评过绿色聚落里的书，后来这个比例涨到了 <strong>{share(greenLate)}</strong>。
        </p>
      )}
    >
      <div id="reading-timeline" className={c.timeWrap} data-atlas-scene="timeline" data-slide-interactive="">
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

const { genre, genreTags, weirdTags, island, gl, links } = cases;
const maxGenreShare = Math.max(...genre.flatMap(({ hits, n }) => hits.map((count) => count / n)));

export function AuthorPaths() {
  return (
    <ContentPage
      label="第三节 · 同一个作者的书"
      title="《斗破苍穹》和《万相之王》，怎么隔了半张地图？"
      lead="把两位作者的书按写作顺序连起来。天蚕土豆从蓝色跳到了绿色，滚开倒是把三个聚落都串了起来。"
      closing={(
        <p>
          蓝色聚落里，后宫文差不多是系统文的五倍。紫色和绿色聚落里，系统文反倒是后宫文的两倍多。<br />
          这些年，优书网讨论得最多的书也从蓝色换成了绿色。<strong>是大家换了口味，还是看书的人换了一拨？</strong>
        </p>
      )}
    >
      <div id="reading-authors" className={c.caseGrid}>
        <div data-atlas-scene="authors">
          <canvas width={1872} height={1160} aria-label="滚开和天蚕土豆的作品在同一张共评地图上的位置" />
        </div>
        <div className={c.casePanel}>
          <h3>三个聚落里的书有什么不同？</h3>
          <p>
            占比按各聚落的全部书目计算。<br />
            「怪谈与诡异」含{weirdTags.slice(0, 3).join('、')}等九类。
          </p>
          <div className={c.genreTable}>
            <div className="column">
              <span>所在聚落</span><span>聚落总书数</span>
              {genreTags.map((tag) => <b key={tag}>{tag}</b>)}
            </div>
            {genre.map(({ group, n, hits }, col) => (
              <div className="column" key={group}>
                <span><i style={{ background: clusterColors[group] }} />{['传统玄幻', '诸天宅系', '系统修仙'][col]}</span>
                <span>{formatNumber(n)} 本</span>
                {hits.map((count, j) => (
                  <b key={genreTags[j]}>
                    <span>{formatNumber(count)} 本</span>
                    {(100 * count / n).toFixed(1)}%
                    <em style={{ width: `${88 * (count / n) / maxGenreShare}%`, background: clusterColors[group] }} />
                  </b>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </ContentPage>
  );
}

export function OtakuIsland() {
  return (
    <ContentPage
      label="第三节 · 宅系文的飞地"
      title="男频和女频之间，那一小撮紫点是什么？"
      lead="「诸天与宅系同人」居然在女频家门口有一块飞地。里面超过三分之二的书都写变身，还真挺符合刻板印象的。"
      closing={(
        <p>
          同样写变身，《末世之黑暗召唤师》里的主角在打虫子，《大唐之我是独孤凤》里的主角在练武功。<br />
          要是有人说他爱看大唐同人，我哪想得到给他推本末世文啊？可偏偏有 <strong>{island.co} 位书友</strong>两本都评过。
        </p>
      )}
    >
      <div id="reading-island" className={c.islandGrid} data-atlas-scene="island">
        <canvas width={2320} height={1120} role="img" aria-label="宅系文飞地在全图中的位置和四本代表作" />
        <div className={c.casePanel}>
          <h3>飞地里的 {island.n} 本书</h3>
          <div className={c.islandTags}>
            {['变身', '百合', '两者都有'].map((tag, i) => {
              const n = [island.ts, island.gl, island.both][i];
              return (
                <div key={tag}>
                  <span>{tag}</span>
                  <span><i style={{ width: `${100 * n / island.n}%` }} /></span>
                  <span>{n} 本</span>
                  <b>{(100 * n / island.n).toFixed(1)}%</b>
                </div>
              );
            })}
          </div>
          <p><b>TS</b> 指性别转换。<br />主角变成了姑娘，又和姑娘谈起了恋爱，书友们管这叫<b>「变百」</b>。</p>
        </div>
      </div>
    </ContentPage>
  );
}

export function IslandReaders() {
  const lily = links.find((item) => item.fid === gl.fid)!;
  const names = ['脑洞基建', '古言女强', '综漫同人', '快穿', '女配言情', '耽美', '百合'];
  return (
    <ContentPage
      label="第三节 · 两边都看的人"
      title="看女频百合的书友，也会去紫色飞地串门吗？"
      lead={`从紫色飞地再往右一点，女主向那边也有座小岛。${gl.n} 本书里，有 ${gl.tagged} 本带「百合」标签。`}
      closing={(
        <p>
          员丘也来过紫色飞地，只评了一本《为动画制作献上美好祝福》。主角穿成了姑娘，正愁自己入错了行。<br />
          2024 年 3 月 7 日，员丘给了一星。<strong>「工作选错了，你换一个工作不行吗？你小弟弟都没了，你还关心这个？」</strong><br />
          第二天，他又跑到女主向那边，给《宠物小精灵之贫民》打了一星。闹了半天，他是去看<strong>宝可梦同人</strong>的。
        </p>
      )}
    >
      <div id="reading-bridge" className={c.bridge} data-atlas-scene="bridge">
        <canvas width={2000} height={940} role="img" aria-label="紫色飞地和女主向百合小岛的三组书及共同留评人数" />
        <div className={c.casePanel}>
          <div className={c.bridgeStat}>
            <strong>{(100 * lily.both / lily.n).toFixed(1)}%</strong>
            <span>在百合岛评过至少两本书的 {lily.n} 人里，<br />有 <b>{lily.both} 人</b>在紫色飞地也评过至少两本。</span>
          </div>
          <div className={c.bridgeBars}>
            {links.map(({ fid, n, both }) => (
              <div key={fid} title={`${both} / ${formatNumber(n)} 人`}>
                <span>{names[fid]}</span>
                <span><i style={{ width: `${100 * both / n}%` }} /></span>
                <b>{(100 * both / n).toFixed(1)}%</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ContentPage>
  );
}

export function IslandZoomYuanqiu() {
  const g3 = groups[3];
  const subs = g3.subs.map((sub) => {
    if (!('topBooks' in sub)) throw new Error('缺少员丘的子群统计 ' + sub.name);
    return sub;
  });
  const film = subs.find((sub) => sub.name.startsWith('华娱演员'))!;
  const lowPct = (100 * film.yqLow / film.yqAll).toFixed(1);
  return (
    <ContentPage
      label="第三节 · 员丘最常逛的圈子"
      title="员丘最常逛的，居然是「华娱演员」圈"
      lead={`把橙色这块放大。员丘在这里评过 ${g3.yqAll} 本书，光是「华娱演员」这个小圈子就占了 ${film.yqAll} 本。要不，给他推本华娱文？`}
      closing={(
        <>
          <p>这 {film.yqAll} 本书里，有 {film.yqFour} 本拿了四星，却有 <strong>{film.yqLow} 本只拿到一二星（{lowPct}%）</strong>。</p>
          <p>知道他平时看什么书，离知道他觉得什么书好看，还差得挺远。</p>
        </>
      )}
    >
      <div id="reading-yuanqiu" className={c.zoomGrid} data-atlas-scene="zoom-yuanqiu">
        <div className={c.zoomPlot}>
          <canvas width={1780} height={1050} aria-label="历史、都市与文娱聚落局部放大图，标出员丘的三星以上与一二星书" />
        </div>
        <div className={c.subPanel}>
          <div className={c.parentPin}>
            <strong>图例</strong>
            青色为三星以上（{g3.yqGe3} 本），棕色为一二星（{g3.yqAll - g3.yqGe3} 本）
          </div>
          <div className={c.subList}>
            {subs.map((sub) => {
              const lowPct = sub.yqAll ? Math.round(100 * sub.yqLow / sub.yqAll) : 0;
              return (
                <div key={sub.fid} className="subRow" data-featured={sub === film}>
                  <div className="head">
                    <b>{sub.name}</b>
                    <span>员丘 {sub.yqAll} 本（四星 {sub.yqFour} · 低分 {lowPct}%）</span>
                  </div>
                  <div className="diff">
                    <span className="pos">{sub.pos.slice(0, 3).map((t) => t.tag).join(' · ')}</span>
                    <span className="books">{sub.topBooks.map((t) => `《${t}》`).join(' ')}</span>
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
  const total = formatNumber(corpus.books);
  return (
    <Section id="reading-atlas" chapter title="附录 · 优书网阅读地图" className={sharedStyles.classes.page}>
      <div className={c.fullStage} data-atlas-scene="full" data-slide-interactive="">
        <canvas width={3840} height={2160} aria-label="全幅可缩放交互地图，支持逐层查看聚落、子群与单书连线" />
        <div className={c.edgePills} data-edges="" />

        <div className={c.fullTopBar}>
          <div className={c.fullSearch}>
            <input type="search" data-search="" placeholder={`搜 ${total} 本书名或作者…`} aria-label={`在全站 ${total} 本书中搜索书名或作者`} />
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
            <h3>优书网 {total} 本书</h3>
          </header>
        </aside>
      </div>
    </Section>
  );
}
