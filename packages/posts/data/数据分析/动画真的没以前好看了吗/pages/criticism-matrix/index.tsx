import { Bar, Chart, Group } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section4-data.json';

const dims = ['story', 'char', 'craft', 'novelty', 'fun', 'adapt', 'meta'] as const;
const dimShort: Record<(typeof dims)[number], string> = {
  story: '剧情节奏',
  char: '角色情感',
  craft: '制作视听',
  novelty: '套路新意',
  fun: '趣味无聊',
  adapt: '改编系列',
  meta: '场外情绪',
};

const matrix = data.criticism.genreMatrix;

const wHeat = 1160;
const hHeat = 612;
const cellW = 138;
const cellH = 44;
const rowGap = 3;
const hTopPad = 42;
const hLeftPad = 156;

function heatOpacity(v: number) {
  return Math.min(0.88, Math.max(0.06, (v - 3) / 34));
}

export function CriticismMatrix() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="差评分布"
      title="所有题材的第一差评都是剧情，少数题材各有雷区"
      description="合并各年份 1〜6 分的日本 TV 实时短评，看看每类题材的差评理由里，大家骂得最多的是什么。一条短评可以有多个理由。"
    >
      <div className={c.bodyWideLeft}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: 1 }}>
            <div className={c.panelHeader} style={{ marginBottom: 4 }}>
              <h3>各题材的差评理由占比（每行合计 100%）</h3>
            </div>
            <Chart
              width={wHeat}
              height={hHeat}
              className={c.chart}
              role="img"
              aria-label="12类题材与7个差评维度的热力图，全部题材差评第一均为剧情节奏，音乐乐队与百合的场外情绪占比最高"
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
                            <Bar x={0} y={0} width={cellW - 6} height={cellH} rx={4} fill={warmColor} fillOpacity={op} />
                            <text
                              x={(cellW - 6) / 2}
                              y={cellH / 2}
                              dy="0.33em"
                              textAnchor="middle"
                              style={{ fill: isDark ? '#ffffff' : 'currentColor', fontSize: 17.5, fontWeight: v >= 18 ? 700 : 500 }}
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
            <strong>所有题材的第一差评都是剧情</strong>
            <p>
              全部 12 类题材无一例外，<strong>剧情节奏（24.6%〜36.4%）</strong>都是最大扣分项，其中科幻机战、悬疑推理和热血战斗最高，故事写崩在任何类型里都最难被原谅。
            </p>
          </div>
          <div>
            <strong>少数题材有鲜明雷区</strong>
            <p>
              <strong>音乐/乐队（15.5%）</strong>与<strong>百合（11.8%）</strong>的场外情绪差评高出日常/异世界两倍以上；后宫与异世界最常被骂<span className={c.highlightWarm}>套路</span>；日常与喜剧最怕无聊（近两成）；运动与悬疑则更容易因画面简陋遭批评。
            </p>
          </div>
          <p className={c.transition}>差评高度集中在剧情和套路。反过来，给高分时大家在夸什么，各题材也这么趋同吗？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
