import { AxisBottom, Bar, Chart, GridRows, Group, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, mutedColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';
import styles from './style.jss';

const h85 = data.highScore85;

// Tier 1: Full-width period distribution
const pW = 1120;
const pH = 195;
const pM = { top: 26, right: 20, bottom: 34, left: 20 };
const pPW = pW - pM.left - pM.right;
const pPH = pH - pM.top - pM.bottom;
const xP = scaleBand({ domain: h85.byPeriod.map(d => d.period), range: [0, pPW], padding: 0.34 });
const yP = scaleLinear({ domain: [0, 12], range: [pPH, 0] });

// Tier 2 Left: Source breakdown
const sW = 540;
const sH = 235;
const xS = scaleLinear({ domain: [0, 24], range: [190, sW - 52] });
const sRowH = sH / h85.sources.length;

// Tier 2 Right: Top studios
const stW = 540;
const stH = 235;
const xSt = scaleLinear({ domain: [0, 8], range: [170, stW - 50] });
const stRowH = stH / h85.topStudios.length;

// Tier 3: Full-width TV length strip
const lW = 1120;
const lH = 42;
const segMid = lW * (h85.tvMidLong / h85.tvCount);
const segSeq = lW * (h85.tvCour1Sequel / h85.tvCount);
const segInd = lW - segMid - segSeq;

export function HighScore85() {
  const c = s2.classes;
  const st = styles.classes;
  const pBW = xP.bandwidth();

  return (
    <AnalysisPage
      eyebrow="8.5+ 剖面"
      title="50 部 8.5 分以上动画，高度集中在少数形态与公司"
      description="1980〜2026 年共有 50 部动画达到 8.5 分，仅占全部入选作品的 0.48%。"
    >
      <div className={c.body}>
        <div className={st.leftCol}>
          {/* Tier 1: Period distribution (full width) */}
          <div className={st.section}>
            <div className={st.sectionHeader}>
              <h3>各时期分布</h3>
              <div className={c.legend} style={{ fontSize: 19, gap: 16 }}>
                <span><Chart width={14} height={13} aria-hidden="true"><Bar x={0} y={1} width={12} height={11} fill={accentColor} /></Chart>独立新作</span>
                <span><Chart width={14} height={13} aria-hidden="true"><Bar x={0} y={1} width={12} height={11} fill={warmColor} fillOpacity={0.85} /></Chart>续作 / 衍生</span>
              </div>
            </div>
            <Chart width={pW} height={pH} className={c.chart} style={{ flex: 'none', height: 'auto' }}
              role="img" aria-label="50部8.5分以上动画各时期分布，2010至2014年11部最高，2015至2019年5部全为续作">
              <Group left={pM.left} top={pM.top}>
                <GridRows scale={yP} tickValues={[0, 6, 12]} width={pPW} stroke="currentColor" strokeOpacity={0.09} />
                <AxisBottom top={pPH} scale={xP} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />
                {h85.byPeriod.map((d) => {
                  const bx = xP(d.period) ?? 0;
                  const stH = pPH - yP(d.standalone);
                  const sqH = yP(d.standalone) - yP(d.total);
                  return (
                    <Group key={d.period}>
                      <Bar x={bx} y={yP(d.standalone)} width={pBW} height={stH} fill={accentColor} fillOpacity={0.88} />
                      <Bar x={bx} y={yP(d.total)} width={pBW} height={sqH} fill={warmColor} fillOpacity={0.85} />
                      <text x={bx + pBW / 2} y={yP(d.total) - 7} textAnchor="middle" className={c.svgValue} style={{ fontSize: 18 }}>
                        {d.total}
                      </text>
                      {d.standalone >= 3 && (
                        <text x={bx + pBW / 2} y={yP(d.standalone / 2)} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 16, fontWeight: 600 }}>
                          {d.standalone}
                        </text>
                      )}
                      {d.sequel >= 3 && (
                        <text x={bx + pBW / 2} y={yP(d.standalone + d.sequel / 2)} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 16, fontWeight: 600 }}>
                          {d.sequel}
                        </text>
                      )}
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </div>

          {/* Tier 2: Sources & Studios side by side */}
          <div className={st.twoCol}>
            <div className={st.section}>
              <div className={st.sectionHeader}>
                <h3>原作来源</h3>
              </div>
              <Chart width={sW} height={sH} className={c.chart} style={{ flex: 'none', height: 'auto' }}
                role="img" aria-label="50部8.5分以上动画来源分布，漫画改21部、原创19部、一般文学小说改7部、GAL改2部、传统轻改1部、Web轻改与手游改0部">
                {h85.sources.map((s, i) => {
                  const cy = i * sRowH + sRowH / 2;
                  const bh = Math.round(sRowH * 0.52);
                  const fill = s.count === 0 ? mutedColor : i === 2 ? accentColor : i < 2 ? blueColor : warmColor;
                  return (
                    <Group key={s.label}>
                      <text x={180} y={cy} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 18 }}>
                        {s.label}
                      </text>
                      <Bar x={190} y={cy - bh / 2} width={Math.max(xS(s.count) - 190, s.count === 0 ? 3 : 0)} height={bh} fill={fill} fillOpacity={s.count === 0 ? 0.35 : 0.85} rx={2} />
                      <text x={xS(s.count) + 8} y={cy} dy="0.33em" className={c.svgValue} style={{ fontSize: 18, fill: s.count === 0 ? warmColor : undefined }}>
                        {s.count} 部
                      </text>
                    </Group>
                  );
                })}
              </Chart>
            </div>

            <div className={st.section}>
              <div className={st.sectionHeader}>
                <h3>主要制作公司</h3>
                <span className={st.subNote}>前 5 家占 54%</span>
              </div>
              <Chart width={stW} height={stH} className={c.chart} style={{ flex: 'none', height: 'auto' }}
                role="img" aria-label="8.5分以上动画制作公司排行，Production I.G 7部、SUNRISE 6部、MADHOUSE与京阿尼各5部、GAINAX 4部">
                {h85.topStudios.map((studio, i) => {
                  const cy = i * stRowH + stRowH / 2;
                  const bh = Math.round(stRowH * 0.54);
                  return (
                    <Group key={studio.name}>
                      <text x={160} y={cy} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 18 }}>
                        {studio.name}
                      </text>
                      <Bar x={170} y={cy - bh / 2} width={xSt(studio.count) - 170} height={bh} fill={i < 5 ? accentColor : blueColor} fillOpacity={i < 5 ? 0.85 : 0.55} rx={2} />
                      <text x={xSt(studio.count) + 8} y={cy} dy="0.33em" className={c.svgValue} style={{ fontSize: 18 }}>
                        {studio.count} 部
                      </text>
                    </Group>
                  );
                })}
              </Chart>
            </div>
          </div>

          {/* Tier 3: Full-width TV length strip */}
          <div className={st.lengthBand}>
            <div className={st.sectionHeader} style={{ marginBottom: 0 }}>
              <h3>32 部 TV 的篇幅</h3>
              <span className={st.subNote}>另有剧场版 {h85.movieCount} 部、OVA {h85.ovaCount} 部</span>
            </div>
            <Chart width={lW} height={lH} style={{ display: 'block', width: '100%', height: 'auto' }}
              role="img" aria-label="32部8.5分以上TV动画篇幅构成：半年番及长篇20部、续作季番8部、无前传独立季番4部">
              <Bar x={0} y={2} width={segMid} height={36} fill={accentColor} fillOpacity={0.88} />
              <Bar x={segMid} y={2} width={segSeq} height={36} fill={warmColor} fillOpacity={0.85} />
              <Bar x={segMid + segSeq} y={2} width={segInd} height={36} fill={blueColor} fillOpacity={0.9} />
              <text x={segMid / 2} y={20} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 18, fontWeight: 600 }}>
                半年 / 长篇 {h85.tvMidLong} 部（62.5%）
              </text>
              <text x={segMid + segSeq / 2} y={20} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 18, fontWeight: 600 }}>
                续作季番 {h85.tvCour1Sequel} 部
              </text>
              <text x={segMid + segSeq + segInd / 2} y={20} dy="0.33em" textAnchor="middle" fill="#fff" style={{ fontSize: 17, fontWeight: 600 }}>
                独立 {h85.tvCour1Standalone} 部
              </text>
            </Chart>
            <p className={st.lengthCaption}>
              全部 4 部独立季番：{h85.standaloneCour1Names.join('、')}。
            </p>
          </div>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>同系列重复入选，近年新作更少</strong>
            <p>50 个条目归并后约 37 个独立系列，攻壳占 4 部、EVA 与虫师各占 3 部。2015 年后的 9 部中，2015〜2019 年全部 5 部均为续作，2020 年后的独立新作仅《奇巧计程车》与《葬送的芙莉莲》两部。</p>
          </div>
          <div>
            <strong>高分集中在漫改、原创与长篇形态</strong>
            <p>50 部作品中，漫改与原创占八成，TV 里半年番与长篇占 62.5%（独立季番 47 年仅 4 部），Web 轻改与手游改仍为 0。不过这些只是历史分布特征，和作品能否成为杰作并没有因果关系。</p>
          </div>
          <p className={c.transition}>底部和顶部都看清了，再看看夹在中间的 6.0〜6.9 分“中坚层”十年间换了什么样。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
