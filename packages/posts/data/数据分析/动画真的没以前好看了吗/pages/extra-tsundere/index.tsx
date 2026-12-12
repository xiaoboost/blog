import { Bar, Chart, Group, Line } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import cases from '../reevaluation-cases.json';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';

const works = cases.byWork.tsundere;
const scoreOrigin = 461;
const scoreScale = 560;
const shareOrigin = 732;
const shareScale = 5.4;
const rowHeight = 100;
const signed = (n: number, digits: number) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(digits);

export function TsundereComparison() {
  const c = s2.classes;
  return (
    <AnalysisPage
      eyebrow="番外 · 五部傲娇动画"
      title="傲娇真的退环境了吗？"
      description="选五部傲娇番，比较 2009〜2014 和 2020〜2026 年的短评。均分取全部带分短评，角色批评占比沿用第五节 15〜200 字的低分样本。"
    >
      <figure className={c.panel}>
        <Chart width={1660} height={604} className={c.chart} role="img"
          aria-label="五部傲娇动画中，三部均分下降，两部上涨。低分短评中批评角色或感情线的比例都上升了。">
          <text x={208} y={32} className={c.svgValue} style={{ fontSize: 25 }}>短评均分变化（分）</text>
          <text x={shareOrigin} y={32} className={c.svgValue} style={{ fontSize: 25 }}>低分短评中批评角色的比例</text>
          <text x={1080} y={32} style={{ fill: blueColor, fontSize: 21 }}>■ 早期</text>
          <text x={1174} y={32} style={{ fill: warmColor, fontSize: 21 }}>■ 近年</text>
          <text x={1460} y={32} textAnchor="end" className={c.svgMuted}>变化（百分点）</text>
          <text x={1640} y={32} textAnchor="end" className={c.svgMuted}>样本数（早 / 近）</text>
          <Group top={65}>
            <Line from={{ x: scoreOrigin, y: 0 }} to={{ x: scoreOrigin, y: works.length * rowHeight }} stroke="currentColor" strokeOpacity={0.45} />
            <Line from={{ x: 690, y: 0 }} to={{ x: 690, y: works.length * rowHeight }} stroke="currentColor" strokeOpacity={0.16} />
            {works.map((work, index) => {
              const [early, late] = work.periods.map(p => 100 * p.count / p.n);
              const end = scoreOrigin + work.scoreDelta * scoreScale;
              const rising = work.scoreDelta > 0;
              const color = rising ? accentColor : warmColor;
              return (
                <Group key={work.id} top={index * rowHeight}>
                  <Line from={{ x: 0, y: 0 }} to={{ x: 1660, y: 0 }} stroke="currentColor" strokeOpacity={0.12} />
                  <text x={0} y={58} className={c.svgValue} style={{ fontSize: 25 }}>《{work.name}》</text>
                  <Bar x={Math.min(scoreOrigin, end)} y={36} width={Math.abs(end - scoreOrigin)} height={28} rx={3} fill={color} />
                  <text x={end + (rising ? 12 : -12)} y={58} textAnchor={rising ? 'start' : 'end'} style={{ fill: color, fontSize: 24, fontWeight: 600 }}>
                    {signed(work.scoreDelta, 2)}
                  </text>
                  <Bar x={shareOrigin} y={26} width={early * shareScale} height={21} rx={3} fill={blueColor} />
                  <Bar x={shareOrigin} y={53} width={late * shareScale} height={21} rx={3} fill={warmColor} />
                  <text x={1100} y={58} className={c.svgLabel} style={{ fontSize: 23 }}>{early.toFixed(1)}% → {late.toFixed(1)}%</text>
                  <text x={1415} y={58} textAnchor="end" className={c.svgValue} style={{ fill: warmColor, fontSize: 24 }}>{signed(late - early, 1)}</text>
                  <text x={1640} y={58} textAnchor="end" className={c.svgMuted} style={{ fontSize: 22 }}>（{work.periods[0].n} / {work.periods[1].n}）</text>
                </Group>
              );
            })}
          </Group>
        </Chart>
        <figcaption style={{ fontSize: 26, lineHeight: 1.55 }}>
          五部里，<strong>《龙与虎》的角色批评占比涨得最多。</strong>翻开短评，大家对大河和龙儿的相处有什么意见？
        </figcaption>
      </figure>
    </AnalysisPage>
  );
}
