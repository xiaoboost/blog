import { AxisBottom, AxisLeft, Bar, Chart, GridRows, Group, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section4-data.json';

const sents = data.blindScale.bySentiment;
const matrix = data.blindScale.eraByWatch;
const tiers = matrix[0].cells.map(c => c.tier.replace('-', '〜'));

// Top chart: same blind sentiment 5 tiers (08-14 vs 20-26 real score)
const w1 = 1120;
const h1 = 290;
const m1 = { top: 26, right: 60, bottom: 42, left: 66 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const x1 = scaleBand({ domain: sents.map(r => r.label), range: [0, pw1], padding: 0.28 });
const y1 = scaleLinear({ domain: [3, 9.4], range: [ph1, 0] });

// Bottom heatmap: 3 join-eras x 6 watch tiers (r - p in 2020-2026)
const w2 = 1120;
const h2 = 248;
const cellW = 148;
const cellH = 48;
const hLeft = 186;
const hTop = 44;

function fmtSigned(v: number) {
  if (Math.abs(v) < 0.005) return '0.00';
  return v > 0 ? `+${v.toFixed(2)}` : `−${Math.abs(v).toFixed(2)}`;
}

export function ScaleBySentiment() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="标尺拆解"
      title="不满的惩罚更重，而新一代高阅片量用户的尺子最严"
      description={(
        <>
          上图按模型从文字读出的 5 档满意程度，对比两期实际打分；<br />
          下图在 2020〜2026 年 65.8 万条未写明分数的追番短评中，看不同人群的实打分比模型猜分高还是低。
        </>
      )}
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>文字满意程度相近时，两期实际打分对比（上方为两期降幅）</h3>
              <div className={c.legend}>
                <span>
                  <Chart width={14} height={12} aria-hidden="true"><Bar x={0} y={1} width={14} height={10} rx={2} fill={blueColor} fillOpacity={0.72} /></Chart>
                  2008〜2014
                </span>
                <span>
                  <Chart width={14} height={12} aria-hidden="true"><Bar x={0} y={1} width={14} height={10} rx={2} fill={warmColor} fillOpacity={0.9} /></Chart>
                  2020〜2026
                </span>
              </div>
            </div>
            <Chart
              width={w1}
              height={h1}
              className={c.chart}
              role="img"
              aria-label="相同盲测情感5档的两期实打分对比，强烈不满从4.86降至3.97降0.88分，偏不满降0.71分，强烈满意仅从8.45降至8.12降0.33分"
            >
              <Group left={m1.left} top={m1.top}>
                <GridRows scale={y1} tickValues={[4, 6, 8]} width={pw1} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={y1} tickValues={[4, 6, 8]} tickFormat={v => `${v}分`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={x1} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />

                {sents.map((r) => {
                  const gx = x1(r.label) ?? 0;
                  const bw = x1.bandwidth();
                  const sw = (bw - 8) / 2;
                  const y0 = y1(r.m08);
                  const y20 = y1(r.m20);
                  return (
                    <Group key={r.s}>
                      <Bar x={gx} y={y0} width={sw} height={ph1 - y0} fill={blueColor} fillOpacity={0.72} rx={3} />
                      <Bar x={gx + sw + 8} y={y20} width={sw} height={ph1 - y20} fill={warmColor} fillOpacity={0.9} rx={3} />
                      <text x={gx + sw / 2} y={y0 + 18} textAnchor="middle" style={{ fill: '#ffffff', fontSize: 15.5, fontWeight: 600 }}>
                        {r.m08.toFixed(2)}
                      </text>
                      <text x={gx + sw + 8 + sw / 2} y={y20 + 18} textAnchor="middle" style={{ fill: '#ffffff', fontSize: 15.5, fontWeight: 600 }}>
                        {r.m20.toFixed(2)}
                      </text>
                      <text x={gx + bw / 2} y={Math.min(y0, y20) - 9} textAnchor="middle" style={{ fill: r.s <= -1 ? warmColor : accentColor, fontSize: 17, fontWeight: 700 }}>
                        {fmtSigned(r.delta)}
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>2020〜2026 注册世代 × 阅片量：实际打分 − 模型猜分</h3>
            </div>
            <Chart
              width={w2}
              height={h2}
              className={c.chart}
              role="img"
              aria-label="2020至2026年注册世代与六档阅片量的标尺偏移热力矩阵，同样看过1000部以上，08至14老用户为正0.12，20至26新一代低至负0.20"
            >
              <Group left={hLeft} top={hTop}>
                {tiers.map((t, ti) => (
                  <text key={t} x={ti * cellW + (cellW - 8) / 2} y={-14} textAnchor="middle" className={c.svgLabel} style={{ fontSize: 17, fontWeight: 600 }}>
                    {t} 部
                  </text>
                ))}

                {matrix.map((row, ri) => {
                  const ry = ri * (cellH + 8);
                  return (
                    <Group key={row.era} top={ry}>
                      <text x={-14} y={cellH / 2} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 18 }}>
                        {row.label}
                      </text>
                      {row.cells.map((cell, ci) => {
                        const pos = cell.rp >= 0;
                        const col = pos ? accentColor : warmColor;
                        const op = Math.min(0.88, Math.max(0.1, Math.abs(cell.rp) / 0.28));
                        const isDark = op >= 0.45;
                        return (
                          <Group key={cell.tier} left={ci * cellW}>
                            <Bar x={0} y={0} width={cellW - 8} height={cellH} rx={5} fill={col} fillOpacity={op} />
                            <text
                              x={(cellW - 8) / 2}
                              y={cellH / 2}
                              dy="0.33em"
                              textAnchor="middle"
                              style={{ fill: isDark ? '#ffffff' : 'currentColor', fontSize: 18, fontWeight: 700 }}
                            >
                              {fmtSigned(cell.rp)}
                            </text>
                          </Group>
                        );
                      })}
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>对差片更狠，对好片相对手稳</strong>
            <p>
              同样表达「强烈不满」，实打分从 4.86 跌到 3.97（<span className={c.highlightWarm}>−0.88</span>）；「偏不满」跌去 0.71 分；而「强烈满意」只降了 <strong>0.33 分</strong>（8.45 → 8.12）。这直接呼应了第一节的发现：6 分以上基本稳住，6 分以下成倍扩容。
            </p>
          </div>
          <div>
            <strong>同为千部老手，世代差了 0.32 分</strong>
            <p>
              同看 1,000+ 部作品，2008〜2014 注册老用户的实打分仍略高于模型猜分（<span className={c.highlight}>+0.12</span>），2015〜2019 接近零线（+0.01），而 2020〜2026 新一代千部用户最低（<span className={c.highlightWarm}>−0.20</span>）——同样的话，少打整整 0.32 分。
            </p>
          </div>
          <p className={c.transition}>至此，追新番时的评论理由和评分尺度都看了一遍，先做个小结。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
