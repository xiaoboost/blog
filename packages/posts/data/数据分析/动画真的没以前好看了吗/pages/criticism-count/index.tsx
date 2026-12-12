import { Bar, Chart, Group, Line } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { blueColor, mutedColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import ending from '../section5-ending.json';

const { multi, histogram } = ending.criticism;
const sum = (values: number[]) => values.reduce((total, n) => total + n, 0);
const works = sum(histogram);
const multiUp = sum(histogram.slice(2));
const threeOrFour = histogram[3] + histogram[4];
const years = ['2009〜2014', '2020〜2026'];
const pct = (share: number) => (share * 100).toFixed(1) + '%';
const barWidth = 940;
const baseline = 302;
const maxCount = Math.max(...histogram);

export function CriticismCount() {
  const c = s2.classes;
  return (
    <AnalysisPage
      eyebrow="一条短评里的批评理由"
      title="一条低分短评里，能挑出几样毛病？"
      description={`还是这 ${works} 部老片。同一条短评里，嫌剧情拖、结尾烂，算一项。要是还嫌角色烦，就算两项。`}
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: 220 }}>
            <div className={c.panelHeader}>
              <h3>低分短评涉及的批评项数（每部等权）</h3>
              <div className={c.legend}>
                <span><i style={{ color: warmColor }}>■</i> 至少两项</span>
                <span><i style={{ color: mutedColor }}>■</i> 一项或零项</span>
              </div>
            </div>
            <Chart width={1120} height={196} className={c.chart} role="img"
              aria-label={`同时批评至少两个方面的低分短评占比从 ${pct(multi[0])} 升至 ${pct(multi[1])}`}>
              {multi.map((share, i) => {
                const split = barWidth * share;
                return (
                  <Group key={years[i]} left={156} top={20 + i * 88}>
                    <text x={-20} y={40} textAnchor="end" className={c.svgLabel} style={{ fontSize: 24 }}>{years[i]}</text>
                    <Bar x={0} y={0} width={split} height={62} rx={4} fill={warmColor} />
                    <Bar x={split + 3} y={0} width={barWidth - split - 3} height={62} rx={4} fill={mutedColor} fillOpacity={0.22} />
                    <text x={split / 2} y={40} textAnchor="middle" style={{ fill: '#fff', fontSize: 28, fontWeight: 700 }}>{pct(share)}</text>
                    <text x={(barWidth + split) / 2} y={40} textAnchor="middle" className={c.svgLabel} style={{ fontSize: 24 }}>{pct(1 - share)}</text>
                  </Group>
                );
              })}
            </Chart>
          </figure>
          <figure className={c.panel} style={{ flex: 365 }}>
            <div className={c.panelHeader}>
              <h3>每部动画有几项批评的占比上升了？</h3>
            </div>
            <Chart width={1120} height={364} className={c.chart} role="img"
              aria-label={histogram.map((n, i) => `${i} 项上升的有 ${n} 部`).join('，')}>
              <Line from={{ x: 10, y: baseline }} to={{ x: 1110, y: baseline }} stroke="currentColor" strokeOpacity={0.25} />
              {histogram.map((count, items) => {
                const height = count / maxCount * 248;
                const highlighted = items === 3 || items === 4;
                return (
                  <Group key={items} left={77 + items * 138}>
                    <Bar x={-40} y={baseline - height} width={80} height={height} rx={3}
                      fill={highlighted ? warmColor : blueColor} fillOpacity={highlighted ? 1 : 0.8} />
                    <text x={0} y={baseline - height - 14} textAnchor="middle" className={c.svgValue}
                      style={{ fill: highlighted ? warmColor : undefined, fontSize: 24 }}>{count} 部</text>
                    <text x={0} y={baseline + 40} textAnchor="middle" className={c.svgLabel}
                      style={{ fill: highlighted ? warmColor : undefined, fontSize: 23, fontWeight: highlighted ? 700 : 400 }}>{items} 项</text>
                  </Group>
                );
              })}
            </Chart>
          </figure>
        </div>
        <aside className={c.insights}>
          <div>
            <strong>每十条低分短评，约四条涉及多项</strong>
            <p>同时批评至少两个方面的低分短评，从早年的 <strong>{pct(multi[0])}</strong> 增至近年的 <strong>{pct(multi[1])}</strong>。</p>
          </div>
          <div>
            <strong>{multiUp} 部老片有多项批评占比上升</strong>
            <p>最常见的是三项或四项一起上升，合计 <strong>{threeOrFour} 部</strong>，占这批老片的 {pct(threeOrFour / works)}。</p>
          </div>
          <p className={c.transition}>把好评也放回来，再做一次第四节的遮分测试。这回，每部动画只跟自己比。</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
