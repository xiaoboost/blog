import { AxisBottom, AxisLeft, Chart, Circle, GridRows, Group, Line, LinePath, scaleBand, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section4-data.json';
import scores from './data.json';

const phrases = data.blindScale.exactPhrases;
const { prediction, annual: curve, byPrediction } = scores;
const group = byPrediction.find(r => r.pred === prediction)!;
const lowerCount = byPrediction.filter(r => r.m20 < r.m08).length;

// Top chart: 0-Token exact-phrase scale drop (08-14 vs 20-26)
const w1 = 1120;
const h1 = 232;
const m1 = { top: 26, right: 36, bottom: 38, left: 72 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const x1 = scaleBand({ domain: phrases.map(r => r.phrase), range: [0, pw1], padding: 0.28 });
const y1 = scaleLinear({ domain: [2.2, 10.6], range: [ph1, 0] });

// The curve covers 2010–2025. The three period means include 2008–2009 and 2026.
const w2 = 1120;
const h2 = 330;
const m2 = { top: 26, right: 36, bottom: 40, left: 72 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const x2 = scaleBand({ domain: curve.map(r => r.year), range: [0, pw2], padding: 0.14 });
const y2 = scaleLinear({ domain: [6.7, 7.9], range: [ph2, 0] });
const ticks = [6.8, 7, 7.2, 7.4, 7.6, 7.8];
const centerX = (year: number) => (x2(year) ?? 0) + x2.bandwidth() / 2;

const firstC = curve[0];
const lastC = curve[curve.length - 1];

function fmtSigned(v: number) {
  if (Math.abs(v) < 0.0005) return '0.00';
  return v > 0 ? `+${v.toFixed(2)}` : `−${Math.abs(v).toFixed(2)}`;
}

export function BlindScaleShift() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="核心实验 · 遮分测试"
      title="说着差不多的话，今天的观众却打出了更低的分数"
      description="两个人都只写了「好看」，一个打了 9 分，一个打了 8 分，很容易看出差别。可要是每个人的说法都不一样呢？"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: 235 }}>
            <div className={c.panelHeader}>
              <h3>整条短评只写完全相同的词，两期均分对比</h3>
              <div className={c.legend} style={{ fontSize: 18 }}>
                <span>
                  <Chart width={14} height={14} aria-hidden="true"><Circle cx={7} cy={7} r={5} fill={blueColor} /></Chart>
                  2008〜2014
                </span>
                <span>
                  <Chart width={14} height={14} aria-hidden="true"><Circle cx={7} cy={7} r={5} fill={warmColor} /></Chart>
                  2020〜2026
                </span>
              </div>
            </div>
            <Chart
              width={w1}
              height={h1}
              className={c.chart}
              role="img"
              aria-label="完全相同极短评在两个时期的真实均分对比，好看从9.21降至8.11，一般从6.07降至5.54，还行从6.71降至6.47"
            >
              <Group left={m1.left} top={m1.top}>
                <GridRows scale={y1} tickValues={[4, 6, 8, 10]} width={pw1} stroke="currentColor" strokeOpacity={0.1} />
                <AxisLeft scale={y1} tickValues={[4, 6, 8, 10]} tickFormat={v => `${v}分`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 17, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph1} scale={x1} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dy: 4 }} />

                {phrases.map((r) => {
                  const cx = (x1(r.phrase) ?? 0) + x1.bandwidth() / 2;
                  const y0 = y1(r.m08);
                  const y20 = y1(r.m20);
                  const diff = r.m20 - r.m08;
                  return (
                    <Group key={r.phrase}>
                      <Line from={{ x: cx, y: y0 }} to={{ x: cx, y: y20 }} stroke={warmColor} strokeWidth={3.5} strokeOpacity={0.7} />
                      <Circle cx={cx} cy={y0} r={5.5} fill={blueColor} />
                      <Circle cx={cx} cy={y20} r={6} fill={warmColor} />
                      <text x={cx} y={y0 - 11} textAnchor="middle" className={c.svgHalo} style={{ fill: blueColor, fontSize: 15, fontWeight: 600 }}>
                        {r.m08.toFixed(2)}
                      </text>
                      <text x={cx} y={y20 + 18} textAnchor="middle" className={c.svgHalo} style={{ fill: warmColor, fontSize: 15, fontWeight: 600 }}>
                        {r.m20.toFixed(2)}（{fmtSigned(diff)}）
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel} style={{ flex: 335 }}>
            <div className={c.panelHeader}>
              <h3>模型都猜 {prediction} 分，观众实际打了几分？</h3>
              <div className={c.legend} style={{ fontSize: 18 }}>
                <span>
                  <Chart width={28} height={14} aria-hidden="true">
                    <Line from={{ x: 0, y: 7 }} to={{ x: 28, y: 7 }} stroke={warmColor} strokeWidth={3} />
                    <Circle cx={14} cy={7} r={4.5} fill={warmColor} />
                  </Chart>
                  观众实际均分（按短评年份）
                </span>
              </div>
            </div>
            <Chart
              width={w2}
              height={h2}
              className={c.chart}
              role="img"
              aria-label={`只看模型猜 ${prediction} 分的追番短评，观众实际均分从 ${firstC.year} 年的 ${firstC.real.toFixed(2)} 分降至 ${lastC.year} 年的 ${lastC.real.toFixed(2)} 分。虚线表示模型猜的 ${prediction} 分。`}
            >
              <Group left={m2.left} top={m2.top}>
                <GridRows scale={y2} tickValues={ticks.filter(t => t !== prediction)} width={pw2} stroke="currentColor" strokeOpacity={0.1} />
                <Line from={{ x: 0, y: y2(prediction) }} to={{ x: pw2, y: y2(prediction) }} stroke={blueColor} strokeDasharray="8 6" strokeWidth={2} />
                <text x={centerX(firstC.year)} y={y2(prediction) + 26} className={c.svgValue} style={{ fill: blueColor, fontSize: 18 }}>
                  模型猜 {prediction} 分
                </text>
                <AxisLeft scale={y2} tickValues={ticks} tickFormat={v => `${v}分`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 18, dx: -8, dy: '0.33em' }} />
                <AxisBottom top={ph2} scale={x2} tickValues={curve.map(r => r.year)} tickFormat={String} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 17, dy: 4 }} />

                <LinePath
                  data={curve}
                  x={r => centerX(r.year)}
                  y={r => y2(r.real)}
                  stroke={warmColor}
                  strokeWidth={4}
                />
                {curve.map(r => (
                  <Circle key={r.year} cx={centerX(r.year)} cy={y2(r.real)} r={4.5} fill={warmColor} />
                ))}

                {curve.filter(r => [2010, 2011, 2014, 2019, 2022, 2025].includes(r.year)).map(r => (
                  <text key={r.year} x={centerX(r.year)} y={y2(r.real) - 14} textAnchor="middle" className={`${c.svgValue} ${c.svgHalo}`} style={{ fill: warmColor, fontSize: 18 }}>
                    {r.real.toFixed(2)}
                  </text>
                ))}
              </Group>
            </Chart>
          </figure>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>同样一句「好看」，差了 1 分多</strong>
            <p>
              只写「好看」，早年平均打 <strong>9.21 分</strong>，近年只打 <span className={c.highlightWarm}>8.11 分</span>。只写「一般」或「烂」的，近年也都少给了半分左右。
            </p>
          </div>
          <div>
            <strong>让 AI 猜猜，写这句话的人打了几分？</strong>
            <p>
              遮住片名、年份和评分，让模型只看正文猜分。{Math.round(data.meta.jptvNoLeakScaleN / 10000)} 万条没写明分数的追番短评里，模型猜 <strong>{prediction} 分</strong>的最多，有 <strong>{Math.round(group.n / 10000)} 万条</strong>。
            </p>
            <p>
              把这组短评按年份分开，再揭开评分。2008〜2014 年均分是 <strong>{group.m08.toFixed(2)} 分</strong>，2015〜2019 年降到 <strong>{group.m15.toFixed(2)} 分</strong>，2020〜2026 年只剩 <span className={c.highlightWarm}>{group.m20.toFixed(2)} 分</span>。
            </p>
            <p>
              从模型猜 1 分到猜 10 分，近年的实际均分都比早年低，<strong>{lowerCount} 个档位无一例外</strong>。
            </p>
          </div>
          <p className={c.transition}>那分数扣在哪儿了？是夸的时候舍不得给高分了，还是骂的时候下手更狠了？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
