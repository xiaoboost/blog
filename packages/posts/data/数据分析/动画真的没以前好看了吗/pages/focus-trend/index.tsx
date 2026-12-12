import { AxisBottom, AxisLeft, Chart, Circle, GridRows, Group, Line, LinePath, scaleLinear } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { tickStyle } from '../../components/annual-trends/lines';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section4-data.json';

type DimKey = 'story' | 'char' | 'craft' | 'novelty' | 'fun' | 'adapt' | 'meta';

const dimOrder: DimKey[] = ['story', 'craft', 'char', 'novelty', 'fun', 'meta', 'adapt'];

const dimColors: Record<DimKey, string> = {
  story: warmColor,
  craft: accentColor,
  char: blueColor,
  novelty: '#c4872c',
  fun: '#7b6ba3',
  meta: '#b85d79',
  adapt: '#8b96a3',
};

const negLabels: Record<DimKey, string> = {
  story: '剧情节奏',
  craft: '制作视听',
  char: '角色情感',
  novelty: '套路新意',
  fun: '趣味无聊',
  meta: '场外情绪',
  adapt: '改编系列',
};

const posLabels: Record<DimKey, string> = {
  story: '剧情节奏',
  craft: '制作视听',
  char: '角色情感',
  novelty: '创意深度',
  fun: '轻松趣味',
  meta: '场外情绪',
  adapt: '改编系列',
};

const negRows = data.criticism.annualDims;
const posRows = data.praise.annualDims;

const w = 1120;
const h = 296;
const m = { top: 18, right: 176, bottom: 34, left: 56 };
const pw = w - m.left - m.right;
const ph = h - m.top - m.bottom;

const xScale = scaleLinear({ domain: [2010, 2025], range: [0, pw] });
const yNeg = scaleLinear({ domain: [0, 36], range: [ph, 0] });
const yPos = scaleLinear({ domain: [0, 40], range: [ph, 0] });
const xTicks = [2010, 2013, 2016, 2019, 2022, 2025];

interface LabelItem {
  key: DimKey;
  label: string;
  val: number;
  rawY: number;
  y: number;
}

function placeEndLabels(items: Omit<LabelItem, 'y'>[], minGap: number, minY: number, maxY: number): LabelItem[] {
  const sorted = [...items].sort((a, b) => a.rawY - b.rawY).map(item => ({ ...item, y: item.rawY }));
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].y - sorted[i - 1].y < minGap) {
      sorted[i].y = sorted[i - 1].y + minGap;
    }
  }
  const last = sorted[sorted.length - 1];
  if (last && last.y > maxY) {
    const overflow = last.y - maxY;
    for (const item of sorted) item.y -= overflow;
    for (let i = sorted.length - 2; i >= 0; i -= 1) {
      if (sorted[i + 1].y - sorted[i].y < minGap) {
        sorted[i].y = sorted[i + 1].y - minGap;
      }
    }
  }
  if (sorted[0] && sorted[0].y < minY) {
    const under = minY - sorted[0].y;
    for (const item of sorted) item.y += under;
  }
  return sorted;
}

const negLast = negRows[negRows.length - 1];
const posLast = posRows[posRows.length - 1];

const negEndLabels = placeEndLabels(
  dimOrder.map(k => ({ key: k, label: negLabels[k], val: negLast.dims[k], rawY: yNeg(negLast.dims[k]) })),
  23,
  8,
  ph - 6,
);

const posEndLabels = placeEndLabels(
  dimOrder.map(k => ({ key: k, label: posLabels[k], val: posLast.dims[k], rawY: yPos(posLast.dims[k]) })),
  23,
  8,
  ph - 6,
);

const highlightNeg = new Set<DimKey>(['story', 'novelty', 'craft', 'meta']);
const highlightPos = new Set<DimKey>(['char', 'craft', 'story', 'novelty']);

export function FocusTrend() {
  const c = s2.classes;

  return (
    <AnalysisPage
      eyebrow="焦点走势"
      title="差评一直集中在剧情，好评则从角色转向制作与剧情"
      description="统计 2010〜2025 年日本 TV 实时短评中，差评（1〜6 分）与好评（7〜10 分）七个维度的逐年占比（每年七项合计 100%）。"
    >
      <div className={c.body}>
        <div className={c.visualStack}>
          <figure className={c.panel} style={{ flex: 1 }}>
            <div className={c.panelHeader}>
              <h3>差评焦点年度走势（1〜6 分）</h3>
            </div>
            <Chart
              width={w}
              height={h}
              className={c.chart}
              role="img"
              aria-label="2010至2025年1至6分差评七维占比走势，剧情节奏稳居30%上下，套路新意从7.9%升至13.9%，制作视听升至14.4%，场外情绪从20.1%降至8.0%"
            >
              <Group left={m.left} top={m.top}>
                <GridRows scale={yNeg} width={pw} tickValues={[0, 10, 20, 30]} stroke="currentColor" strokeOpacity={0.1} />
                {dimOrder.map(k => {
                  const keyLine = highlightNeg.has(k);
                  return (
                    <Group key={k}>
                      <LinePath
                        data={negRows}
                        x={r => xScale(r.year)}
                        y={r => yNeg(r.dims[k])}
                        stroke={dimColors[k]}
                        strokeWidth={keyLine ? 2.8 : 1.9}
                        strokeOpacity={keyLine ? 0.96 : 0.68}
                      />
                      <Circle cx={xScale(2010)} cy={yNeg(negRows[0].dims[k])} r={keyLine ? 3.5 : 2.6} fill={dimColors[k]} />
                      <Circle cx={xScale(2025)} cy={yNeg(negLast.dims[k])} r={keyLine ? 4.2 : 3} fill={dimColors[k]} />
                    </Group>
                  );
                })}

                {negEndLabels.map(item => {
                  const keyLine = highlightNeg.has(item.key);
                  return (
                    <Group key={item.key}>
                      <Line
                        from={{ x: pw + 5, y: item.rawY }}
                        to={{ x: pw + 18, y: item.y }}
                        stroke={dimColors[item.key]}
                        strokeWidth={1.1}
                        strokeOpacity={0.55}
                      />
                      <text
                        x={pw + 22}
                        y={item.y}
                        dy="0.35em"
                        style={{
                          fill: dimColors[item.key],
                          fontSize: keyLine ? 16.5 : 15,
                          fontWeight: keyLine ? 700 : 500,
                        }}
                      >
                        {item.label} {item.val.toFixed(1)}%
                      </text>
                    </Group>
                  );
                })}

                <AxisLeft
                  scale={yNeg}
                  tickValues={[0, 10, 20, 30]}
                  tickFormat={v => `${v}%`}
                  hideAxisLine
                  hideTicks
                  tickLength={0}
                  tickLabelProps={{ ...tickStyle, fontSize: 17, dx: -8, dy: '0.33em' }}
                />
                <AxisBottom
                  top={ph}
                  scale={xScale}
                  tickValues={xTicks}
                  tickFormat={v => String(v)}
                  hideAxisLine
                  hideTicks
                  tickLength={0}
                  tickLabelProps={{ ...tickStyle, fontSize: 17, dy: 4 }}
                />
              </Group>
            </Chart>
          </figure>

          <figure className={c.panel} style={{ flex: 1 }}>
            <div className={c.panelHeader}>
              <h3>好评焦点年度走势（7〜10 分）</h3>
            </div>
            <Chart
              width={w}
              height={h}
              className={c.chart}
              role="img"
              aria-label="2010至2025年7至10分好评七维占比走势，角色情感从37.1%一路降至22.9%，剧情节奏从6.8%翻倍至15.8%，制作视听升至22%至24%并一度反超角色"
            >
              <Group left={m.left} top={m.top}>
                <GridRows scale={yPos} width={pw} tickValues={[0, 10, 20, 30, 40]} stroke="currentColor" strokeOpacity={0.1} />
                {dimOrder.map(k => {
                  const keyLine = highlightPos.has(k);
                  return (
                    <Group key={k}>
                      <LinePath
                        data={posRows}
                        x={r => xScale(r.year)}
                        y={r => yPos(r.dims[k])}
                        stroke={dimColors[k]}
                        strokeWidth={keyLine ? 2.8 : 1.9}
                        strokeOpacity={keyLine ? 0.96 : 0.68}
                      />
                      <Circle cx={xScale(2010)} cy={yPos(posRows[0].dims[k])} r={keyLine ? 3.5 : 2.6} fill={dimColors[k]} />
                      <Circle cx={xScale(2025)} cy={yPos(posLast.dims[k])} r={keyLine ? 4.2 : 3} fill={dimColors[k]} />
                    </Group>
                  );
                })}

                {posEndLabels.map(item => {
                  const keyLine = highlightPos.has(item.key);
                  return (
                    <Group key={item.key}>
                      <Line
                        from={{ x: pw + 5, y: item.rawY }}
                        to={{ x: pw + 18, y: item.y }}
                        stroke={dimColors[item.key]}
                        strokeWidth={1.1}
                        strokeOpacity={0.55}
                      />
                      <text
                        x={pw + 22}
                        y={item.y}
                        dy="0.35em"
                        style={{
                          fill: dimColors[item.key],
                          fontSize: keyLine ? 16.5 : 15,
                          fontWeight: keyLine ? 700 : 500,
                        }}
                      >
                        {item.label} {item.val.toFixed(1)}%
                      </text>
                    </Group>
                  );
                })}

                <AxisLeft
                  scale={yPos}
                  tickValues={[0, 10, 20, 30, 40]}
                  tickFormat={v => `${v}%`}
                  hideAxisLine
                  hideTicks
                  tickLength={0}
                  tickLabelProps={{ ...tickStyle, fontSize: 17, dx: -8, dy: '0.33em' }}
                />
                <AxisBottom
                  top={ph}
                  scale={xScale}
                  tickValues={xTicks}
                  tickFormat={v => String(v)}
                  hideAxisLine
                  hideTicks
                  tickLength={0}
                  tickLabelProps={{ ...tickStyle, fontSize: 17, dy: 4 }}
                />
              </Group>
            </Chart>
          </figure>
        </div>

        <aside className={c.insights}>
          <div>
            <strong>差评：剧情稳居三成，套路和制作走高</strong>
            <p>
              2012 年以后，<strong>剧情节奏</strong>每年都占差评的 30% 上下。真正一路往上走的是<span className={c.highlightWarm}>套路新意</span>（7.9% → 13.9%）和<strong>制作视听</strong>（11.4% → 14.4%）；早年偏高的场外情绪（20.1% → 8.0%）和改编争议则在缩水。
            </p>
          </div>
          <div>
            <strong>好评：角色大幅回落，制作与剧情抬头</strong>
            <p>
              2010 年近四成好评都在夸<strong>角色情感（37.1%）</strong>，之后一路滑落到 22% 左右；同期<span className={c.highlight}>剧情节奏</span>翻倍（6.8% → 15.8%），创意深度近乎翻倍（5.6% → 10.5%），制作视听也在 2020 年后反超角色。
            </p>
          </div>
          <p className={c.transition}>看完了整体走势。落到具体题材上，不同类型动画被骂的雷区一样吗？</p>
        </aside>
      </div>
    </AnalysisPage>
  );
}
