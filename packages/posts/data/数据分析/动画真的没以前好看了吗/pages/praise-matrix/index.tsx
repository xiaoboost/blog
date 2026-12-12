import { Bar, Chart, Group } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { accentColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section4-data.json';

const dims = ['craft', 'char', 'fun', 'story', 'novelty', 'adapt', 'meta'] as const;
const dimShort: Record<(typeof dims)[number], string> = {
  craft: '制作视听',
  char: '角色情感',
  fun: '轻松趣味',
  story: '剧情节奏',
  novelty: '创意深度',
  adapt: '改编系列',
  meta: '场外情绪',
};

const matrix = data.praise.genreMatrix;

const wHeat = 1160;
const hHeat = 612;
const cellW = 138;
const cellH = 44;
const rowGap = 3;
const hTopPad = 42;
const hLeftPad = 156;

function heatOpacity(v: number) {
  return Math.min(0.88, Math.max(0.06, (v - 2) / 29));
}

export function PraiseMatrix() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="好评分布"
      title="与差评不同，好作品各有各的夸法"
      description="合并各年份 7〜10 分的日本 TV 实时短评，看看每类题材的好评理由里，大家夸得最多的是什么。一条短评可以有多个理由。"
    >
      <div className={c.bodyWideLeft}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: 1 }}>
            <div className={c.panelHeader} style={{ marginBottom: 4 }}>
              <h3>各题材的好评理由占比（每行合计 100%）</h3>
            </div>
            <Chart
              width={wHeat}
              height={hHeat}
              className={c.chart}
              role="img"
              aria-label="12 类题材的好评理由占比。音乐最常被夸制作，运动和恋爱最常被夸角色，悬疑最常被夸剧情，喜剧最常被夸有趣。"
            >
              <Group left={hLeftPad} top={hTopPad}>
                {dims.map((d, di) => (
                  <text key={d} x={di * cellW + (cellW - 6) / 2} y={-14} textAnchor="middle" className={c.svgLabel} style={{ fontSize: 18, fontWeight: 600 }}>
                    {dimShort[d]}
                  </text>
                ))}

                {matrix.map((row, ri) => {
                  const ry = ri * (cellH + rowGap);
                  return (
                    <Group key={row.genre} top={ry}>
                      <text x={-14} y={cellH / 2} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 18 }}>
                        {row.genre}
                      </text>
                      {dims.map((d, di) => {
                        const v = row.dims[d];
                        const op = heatOpacity(v);
                        const isDark = op >= 0.48;
                        return (
                          <Group key={d} left={di * cellW}>
                            <Bar x={0} y={0} width={cellW - 6} height={cellH} rx={4} fill={accentColor} fillOpacity={op} />
                            <text
                              x={(cellW - 6) / 2}
                              y={cellH / 2}
                              dy="0.33em"
                              textAnchor="middle"
                              style={{ fill: isDark ? '#ffffff' : 'currentColor', fontSize: 17.5, fontWeight: v >= 22 ? 700 : 500 }}
                            >
                              {v.toFixed(1)}%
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
            <strong>每类题材都有自己的招牌卖点</strong>
            <p>
              看音乐番，大家最常夸<strong>制作视听（28.3%）</strong>，看运动番和恋爱番，夸得最多的却是<strong>角色情感（30.9% / 30.4%）</strong>。到了悬疑番，排第一的是<strong>剧情节奏（26.7%）</strong>，喜剧则是<strong>轻松趣味（29.4%）</strong>。
            </p>
          </div>
          <div>
            <strong>夸的地方不同，变化却很一致</strong>
            <p>
              对比 2008〜2014 年和 2020〜2026 年写下的好评，12 类题材里，夸<span className={c.highlight}>剧情节奏</span>的占比都升了，夸<strong>角色情感</strong>的占比都降了。就拿运动番来说，夸角色的占比少了 <strong>10.4 个百分点</strong>，夸剧情的占比多了 <strong>8 个百分点</strong>。
            </p>
          </div>
          <p className={c.transition}>要是限定在同一批新番，甚至夸的也是同一个地方，阅片量不同的观众给分会差多少？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
