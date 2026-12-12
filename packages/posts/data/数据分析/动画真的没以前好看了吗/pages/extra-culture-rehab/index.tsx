import { AxisBottom, Bar, Chart, GridColumns, Group, Line, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section5-data.json';

const cultKws = data.extras.emotionWords.filter(r =>
  ['萌/治愈/感动/燃', '扭曲/重力/假药/乐子', '厕纸/流水线/工业糖精', '烂尾/高开低走'].includes(r.label),
);
const rehab = data.extras.rehabilitated;

const w1 = 1120;
const h1 = 264;
const m1 = { top: 20, right: 294, bottom: 38, left: 206 };
const pw1 = w1 - m1.left - m1.right;
const ph1 = h1 - m1.top - m1.bottom;
const x1 = scaleLinear({ domain: [0, 820], range: [0, pw1] });
const row1 = ph1 / cultKws.length;

const w2 = 1120;
const h2 = 296;
const m2 = { top: 28, right: 175, bottom: 38, left: 168 };
const pw2 = w2 - m2.left - m2.right;
const ph2 = h2 - m2.top - m2.bottom;
const x2 = scaleLinear({ domain: [-1.25, 0.72], range: [0, pw2] });
const xZero2 = x2(0);
const xBase2 = x2(-0.32);
const row2 = ph2 / rehab.length;

function fmtSigned(v: number) {
  if (Math.abs(v) < 0.005) return '0.00';
  return v > 0 ? `+${v.toFixed(2)}` : `−${Math.abs(v).toFixed(2)}`;
}

export function ExtraCultureRehab() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="番外 · 短评用词和老片口碑"
      title="“烂尾”提得少了，当年挨骂的动画呢？"
      description="从约 286.5 万条带分短评中统计四组词，每条短评每组只算一次。下图另选六部老动画，比较两期短评均分。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>每万条短评有多少条提到这些词？（08〜14 蓝 ｜ 20〜26 橙或青）</h3>
            </div>
            <Chart
              width={w1}
              height={h1}
              className={c.chart}
              role="img"
              aria-label={cultKws.map(r => `每万条短评中提到${r.label}的从${r.r08}条变为${r.r20}条`).join('。')}
            >
              <Group left={m1.left} top={m1.top}>
                <GridColumns scale={x1} tickValues={[0, 200, 400, 600, 800]} height={ph1} stroke="currentColor" strokeOpacity={0.08} />
                <AxisBottom top={ph1} scale={x1} tickValues={[0, 200, 400, 600, 800]} tickFormat={v => `${v}/万`} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 17, dy: 4 }} />

                {cultKws.map((r, i) => {
                  const cy = i * row1 + row1 / 2;
                  const rise = r.r20 > r.r08;
                  const col20 = rise ? warmColor : accentColor;
                  return (
                    <Group key={r.label}>
                      <text x={-12} y={cy} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 17 }}>
                        {r.label}
                      </text>
                      <Bar x={0} y={cy - 14} width={Math.max(3, x1(r.r08))} height={12} rx={2} fill={blueColor} fillOpacity={0.72} />
                      <Bar x={0} y={cy + 2} width={Math.max(3, x1(r.r20))} height={12} rx={2} fill={col20} fillOpacity={0.9} />
                      <text x={pw1 + 12} y={cy} dy="0.33em" className={c.svgValue} style={{ fill: col20, fontSize: 16.5 }}>
                        {r.r08} → {r.r20}/万（近年均分 {r.s20.toFixed(2)}）
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel}>
            <div className={c.panelHeader}>
              <h3>六部老动画的均分变化（09〜14 → 20〜26）</h3>
            </div>
            <Chart
              width={w2}
              height={h2}
              className={c.chart}
              role="img"
              aria-label={rehab.map(r => `${r.label}的短评均分从${r.early.toFixed(2)}变为${r.late.toFixed(2)}`).join('。')}
            >
              <Group left={m2.left} top={m2.top}>
                <GridColumns scale={x2} tickValues={[-1.0, -0.5, 0, 0.5]} height={ph2} stroke="currentColor" strokeOpacity={0.08} />
                <Line from={{ x: xZero2, y: -10 }} to={{ x: xZero2, y: ph2 }} stroke="currentColor" strokeOpacity={0.32} strokeWidth={1.5} />
                <Line from={{ x: xBase2, y: -10 }} to={{ x: xBase2, y: ph2 }} stroke={warmColor} strokeOpacity={0.75} strokeWidth={2} strokeDasharray="5 5" />
                <text x={xBase2} y={-15} textAnchor="middle" style={{ fill: warmColor, fontSize: 15.5, fontWeight: 600 }}>
                  08〜14 年首播组均值 (−0.32)
                </text>
                <AxisBottom top={ph2} scale={x2} tickValues={[-1.0, -0.5, 0, 0.5]} tickFormat={v => Number(v) === 0 ? '0' : fmtSigned(Number(v))} hideAxisLine hideTicks tickLength={0} tickLabelProps={{ ...tickStyle, fontSize: 17, dy: 4 }} />

                {rehab.map((r, i) => {
                  const cy = i * row2 + row2 / 2;
                  const xv = x2(r.delta);
                  const bx = Math.min(xZero2, xv);
                  const bw = Math.max(2, Math.abs(xv - xZero2));
                  const col = r.delta >= 0 ? accentColor : warmColor;
                  return (
                    <Group key={r.label}>
                      <text x={-12} y={cy} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 18 }}>
                        {r.label}
                      </text>
                      <Bar x={bx} y={cy - 10} width={bw} height={20} rx={3} fill={col} fillOpacity={0.88} />
                      <text x={pw2 + 12} y={cy} dy="0.33em" className={c.svgValue} style={{ fill: col, fontSize: 16.5 }}>
                        {fmtSigned(r.delta)}（{r.early.toFixed(2)}→{r.late.toFixed(2)}）
                      </text>
                    </Group>
                  );
                })}
              </Group>
            </Chart>
          </figure>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>“萌”这一组依然最常见</strong>
            <p>
              每万条里，提到这组词的从 790 条降到约 334 条，还是“扭曲、乐子”等词的两倍多。提到“烂尾”或“高开低走”的比例也低了 <strong>30%</strong>。提到“乐子”的人，有时恰好在抱怨别人只顾着找乐子。
            </p>
          </div>
          <div>
            <strong>《刀剑神域》涨了半分</strong>
            <p>
              《刀剑神域》涨了 <strong>0.52 分</strong>。几部催泪动画走向不同，《未闻花名》低了 1.09 分，《CLANNAD AS》却升至 9.20 分。
            </p>
          </div>
          <p className={c.transition}>还有一部也涨了分。当年被吐槽得那么狠的《罪恶王冠》，现在大家更喜欢它的剧情了？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
