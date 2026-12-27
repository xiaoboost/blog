import { ContentPage } from '../../components/content-page';
import { accentColor, secondaryColor } from '../constants';
import { formatNumber } from '../data';
import facts from './facts.json';
import styles from './style.jss';

const c = styles.classes;
const { yuanqiu, tagShifts } = facts;

const starPalette = [
  { color: accentColor, opacity: 0.92 },
  { color: accentColor, opacity: 0.48 },
  { color: 'currentColor', opacity: 0.2 },
  { color: secondaryColor, opacity: 0.56 },
  { color: secondaryColor, opacity: 0.92 },
] as const;

export function PeerCheck() {
  return (
    <ContentPage
      label="第三节 · 从 201 本书找同好"
      title="顺着这 201 本书，牵出了半个优书网"
      lead={`员丘给了三星、四星的这 ${yuanqiu.ge3} 本书，有 ${formatNumber(yuanqiu.peersGe1)} 位书友也给其中至少一本打了三星以上。我挑出了和他重合最多的四位。`}
      closing={(
        <p>
          几万本书，这可怎么挑？要不先把分数放一边，看看<strong>哪些书总被同一批人读到</strong>？<br />
          我照着这个思路，给优书网画了张地图。
        </p>
      )}
    >
      <div className={c.peersLayout}>
        <div className={c.peerTable}>
          <div>
            <span>书友</span>
            <span>共同 ≥3★</span>
            <span>全部打分分布（≥3★ 占比）</span>
            <span>员丘打 1–2★<br />他却给 ≥3★</span>
          </div>
          {yuanqiu.topPeers.map((peer) => {
            const sum = peer.stars.reduce((a, b) => a + b, 0);
            return (
              <div key={peer.label}>
                <b className="peerName">{peer.label}<small>写过 {formatNumber(peer.total)} 条书评</small></b>
                <b>{peer.sharedGe3} 本</b>
                <div>
                  <span>均星 {peer.avgScore.toFixed(2)} · <strong>{peer.ge3Pct.toFixed(1)}%</strong> 给 ≥3★</span>
                  <div className={c.starStrip} aria-hidden="true">
                    {peer.stars.map((cnt, i) => (
                      <i
                        key={i}
                        style={{
                          width: `${100 * cnt / sum}%`,
                          background: starPalette[i].color,
                          opacity: starPalette[i].opacity,
                        }}
                      />
                    ))}
                  </div>
                </div>
                <em>{peer.clashOnYqLow} 本</em>
              </div>
            );
          })}
        </div>

        <div className={c.peerSummary}>
          <h3>把这些人的书单合起来呢？</h3>
          <div className={c.explosion}>
            <div>
              <span>所有重合 ≥1 本的 {formatNumber(yuanqiu.peersGe1)} 位书友</span>
              <b>{formatNumber(yuanqiu.peersGe1Books)} 本书</b>
            </div>
            <div>
              <span>收紧到重合 ≥3 本的 {formatNumber(yuanqiu.peersGe3)} 位书友</span>
              <b>{formatNumber(yuanqiu.peersGe3Books)} 本书</b>
            </div>
          </div>
          <p>
            排在前两位的 <strong>{yuanqiu.topPeers[0].label}</strong> 和 <strong>{yuanqiu.topPeers[1].label}</strong>，书评写得多，平时又有八九成的评分在三星以上。光凭这三十来本书，我还真说不准他俩跟员丘有多合拍。
          </p>
        </div>
      </div>
    </ContentPage>
  );
}

export function TagTrends() {
  const rising = [...tagShifts.rising].sort((a, b) => b.diff - a.diff);
  const falling = [...tagShifts.falling].sort((a, b) => a.diff - b.diff);
  const maxShare = Math.max(...[...rising, ...falling].map((item) => Math.max(item.early, item.late)));

  return (
    <ContentPage
      label="第三节 · 书评里的题材迁移"
      title="这十年，哪类书的占比涨得最多？"
      lead="按每本书的书评中位年份分组，只看有标签的书。浅灰是 2015–17 年的 8,844 本，彩色是 2021–24 年的 14,495 本。"
      closing={(
        <p>
          「系统」的占比几乎翻了一番，才排第二。排在头一位的是<strong>「女主文」</strong>，从 7.4% 涨到了 23.4%。<br />
          再看那张地图，男频和女频中间隔着好大一片空白。两边的书友真就各看各的？
        </p>
      )}
    >
      <div id="reading-trends" className={c.trendsWrap}>
        <div className={c.trendsCols}>
          <div className={c.trendCol}>
            <h3>上升最多<span>2015–17 → 2021–24</span></h3>
            {rising.map((item) => (
              <div key={item.tag} className="row">
                <span>{item.tag}</span>
                <div className="barTrack">
                  <div className="earlyBar" style={{ width: `${100 * item.early / maxShare}%` }} />
                  <div className="lateBar" style={{ width: `${100 * item.late / maxShare}%`, background: secondaryColor }} />
                </div>
                <div className="vals">
                  <small>{item.early.toFixed(1)}%→</small>
                  <b style={{ color: secondaryColor }}>{item.late.toFixed(1)}%</b>
                </div>
              </div>
            ))}
          </div>

          <div className={`${c.trendCol} ${c.trendColFall}`}>
            <h3>下降最多<span>2015–17 → 2021–24</span></h3>
            {falling.map((item) => (
              <div key={item.tag} className="row">
                <span>{item.tag}</span>
                <div className="barTrack">
                  <div className="earlyBar" style={{ width: `${100 * item.early / maxShare}%` }} />
                  <div className="lateBar" style={{ width: `${100 * item.late / maxShare}%`, background: accentColor }} />
                </div>
                <div className="vals">
                  <small>{item.early.toFixed(1)}%→</small>
                  <b style={{ color: accentColor }}>{item.late.toFixed(1)}%</b>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ContentPage>
  );
}
