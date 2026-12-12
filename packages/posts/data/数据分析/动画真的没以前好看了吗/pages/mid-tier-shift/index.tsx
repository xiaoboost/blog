import { Bar, Chart, Group, Line, scaleLinear } from '@blog/mdx-chart';
import { Table, type TableColumn } from '@blog/mdx-slide';
import { AnalysisPage } from '../../components/analysis-page';
import { accentColor, blueColor, mutedColor, warmColor } from '../section2-colors';
import data from '../section2-data.json';
import s2 from '../section2.jss';

type Row = (typeof data.midTier)[number];
const rows = data.midTier;

const origColor = '#7b6d8d';

const w = 1120;
const h = 345;
const m = { top: 16, right: 20, bottom: 10, left: 145 };
const pw = w - m.left - m.right;
const ph = h - m.top - m.bottom;
const xPct = scaleLinear({ domain: [0, 100], range: [0, pw] });
const rowH = ph / rows.length;
const barH = 38;
const barTopOffset = Math.round(rowH - barH - 8);

const columns: TableColumn<Row>[] = [
  { key: 'period', heading: '发行时期', rowHeader: true, render: r => r.period },
  { key: 'total', heading: '作品数', render: r => `${r.total} 部` },
  { key: 'manga', heading: '漫画改', render: r => r.period === '2020〜2024' ? <span className={s2.classes.highlight}>{r.mangaShare.toFixed(1)}%</span> : `${r.mangaShare.toFixed(1)}%` },
  { key: 'cour1', heading: '季番', render: r => `${r.cour1Share.toFixed(1)}%` },
  { key: 'cour2', heading: '半年番', render: r => `${r.cour2Share.toFixed(1)}%` },
  { key: 'seq', heading: '续作', render: r => `${r.sequelShare.toFixed(1)}%` },
];

export function MidTierShift() {
  const c = s2.classes;
  return (
    <AnalysisPage
      eyebrow="中坚变迁"
      title="6.0〜6.9 分的中坚层，越来越像“漫改季番”的天下"
      description="日本普通 TV 中，6.0〜6.9 分是体量最大、代表及格线常态的分段。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: '0 0 auto' }}>
            <div className={c.panelHeader}>
              <div className={c.legend}>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={accentColor} fillOpacity={0.85} /></Chart>
                  漫画改
                </span>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={warmColor} fillOpacity={0.85} /></Chart>
                  Web 轻改
                </span>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={blueColor} fillOpacity={0.8} /></Chart>
                  传统轻改
                </span>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={origColor} fillOpacity={0.8} /></Chart>
                  纯动画原创
                </span>
                <span>
                  <Chart width={15} height={14} aria-hidden="true"><Bar x={0} y={1} width={13} height={12} fill={mutedColor} fillOpacity={0.35} /></Chart>
                  其他（游戏改 / 跨媒介 / 一般小说等）
                </span>
              </div>
            </div>
            <Chart width={w} height={h} className={c.chart} style={{ flex: 'none', height: 'auto' }}
              role="img" aria-label="日本TV 6.0至6.9分段来源构成堆叠图，漫画改占比从2010至2014年的37.3%升至2020至2024年的61.0%">
              <Group left={m.left} top={m.top}>
                {rows.map((r, i) => {
                  const yPos = i * rowH + barTopOffset;
                  const otherShare = Number((100 - r.mangaShare - r.webShare - r.tradLnShare - r.pureOrigShare).toFixed(1));
                  const segs = [
                    { key: 'manga', val: r.mangaShare, fill: accentColor, opacity: 0.85, textFill: '#fff' },
                    { key: 'web', val: r.webShare, fill: warmColor, opacity: 0.85, textFill: '#fff' },
                    { key: 'trad', val: r.tradLnShare, fill: blueColor, opacity: 0.8, textFill: '#fff' },
                    { key: 'orig', val: r.pureOrigShare, fill: origColor, opacity: 0.8, textFill: '#fff' },
                    { key: 'other', val: otherShare, fill: mutedColor, opacity: 0.32, textFill: 'currentColor' },
                  ];
                  let acc = 0;
                  return (
                    <Group key={r.period}>
                      <text x={-12} y={yPos + barH / 2} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 19 }}>
                        {r.period}
                      </text>
                      {segs.map((seg) => {
                        const start = acc;
                        acc += seg.val;
                        if (seg.val <= 0) return null;
                        const x0 = xPct(start);
                        const x1 = xPct(acc);
                        const segW = x1 - x0;
                        const midX = (x0 + x1) / 2;
                        const inside = seg.val >= 6;
                        return (
                          <Group key={seg.key}>
                            <Bar x={x0} y={yPos} width={segW} height={barH} fill={seg.fill} fillOpacity={seg.opacity} />
                            {inside ? (
                              <text
                                x={midX}
                                y={yPos + barH / 2}
                                dy="0.33em"
                                textAnchor="middle"
                                fill={seg.textFill}
                                style={{ fontSize: seg.key === 'manga' ? 18 : 16, fontWeight: 600, opacity: seg.key === 'other' ? 0.72 : 1 }}
                              >
                                {`${seg.val.toFixed(1)}%`}
                              </text>
                            ) : (
                              <Group>
                                <Line from={{ x: midX, y: yPos - 1 }} to={{ x: midX, y: yPos - 11 }} stroke={seg.fill} strokeWidth={1.6} />
                                <text
                                  x={midX}
                                  y={yPos - 15}
                                  textAnchor="middle"
                                  fill={seg.fill}
                                  style={{ fontSize: 16, fontWeight: 600 }}
                                >
                                  {`${seg.val.toFixed(1)}%`}
                                </text>
                              </Group>
                            )}
                          </Group>
                        );
                      })}
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center' }}>
            <Table className={c.compactTable} aria-label="日本 TV 6.0〜6.9 分段结构演变表" rows={rows} rowKey={r => r.period} columns={columns} />
          </div>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>漫改独自撑起六成</strong>
            <p>2005〜2014 年，6.0〜6.9 分段由漫改、传统轻改、纯原创和游戏改等共同构成；到 2020〜2024 年，漫画改占比升至 61.0%，传统轻改与纯原创分别退至 4.6% 与 11.0%。</p>
          </div>
          <div>
            <strong>同步向季番与续作收敛</strong>
            <p>这一档的季番占比从 46.8% 升至 78.4%，半年番从 33.5% 缩至 13.4%，续作占比从 16.9% 升至 30.8%，形态上比十年前明显单一。</p>
          </div>
          <p className={c.transition}>至此低分、中坚与高分三个切面都已拆完，下一页把第二节的证据合在一起看。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
