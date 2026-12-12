import { Bar, Chart, Group } from '@blog/mdx-chart';
import { AnalysisPage } from '../../components/analysis-page';
import { accentColor, blueColor, warmColor } from '../section2-colors';
import s2 from '../section2.jss';
import data from '../section5-data.json';

const dimensions = [
  ['craft', '制作视听'], ['story', '剧情节奏'], ['novelty', '创意新意'],
  ['char', '角色情感'], ['fun', '轻松趣味'], ['adapt', '改编系列'], ['meta', '场外情绪'],
] as const;

export function ClassicsEraHeatmap({ kind }: { kind: 'praise' | 'criticism' }) {
  const c = s2.classes;
  const praise = kind === 'praise';
  const rows = praise ? data.eraHeatmap.posDelta : data.eraHeatmap.negDelta;
  const color = praise ? accentColor : warmColor;
  const reasons = praise ? '好评里的正面理由' : '低分里的负面理由';
  const focus = dimensions.findIndex(([key]) => key === (praise ? 'novelty' : 'char'));

  return (
    <AnalysisPage
      eyebrow={praise ? '老片的好评' : '老片的低分'}
      title={praise ? '十二类老片的好评里，夸创意的比例都上升了' : '十二类老片里，十一类的角色批评占比上升'}
      description={`比较 1,339 部老片在 2009〜2014 和 2020〜2026 年的${praise ? '好评' : '低分短评'}，看各项理由在同类题材中的占比变化。一条短评可有多个理由。`}
    >
      <div className={c.bodyWideLeft}>
        <figure className={c.panel}>
          <div className={c.panelHeader} style={{ marginBottom: 4 }}>
            <h3>{praise ? '153,907 条 7〜10 分短评' : '37,484 条 1〜6 分短评'} · 理由占比变化（百分点）</h3>
            <div className={c.legend}>
              <span><i style={{ color }}>■</i> 上升</span>
              <span><i style={{ color: blueColor }}>■</i> 下降</span>
            </div>
          </div>
          <Chart width={1160} height={612} className={c.chart} role="img" aria-label={`${reasons}按十二类题材、七个维度比较两期标签占比`}>
            <Group left={156} top={42}>
              {dimensions.map(([key, label], col) => (
                <text key={key} x={col * 138 + 66} y={-14} textAnchor="middle" className={c.svgLabel} style={{ fontSize: 18, fontWeight: 600, fill: col === focus ? color : undefined }}>{label}</text>
              ))}
              {rows.map((row, i) => (
                <Group key={row.genre} top={i * 47}>
                  <text x={-14} y={22} dy="0.33em" textAnchor="end" className={c.svgLabel} style={{ fontSize: 18 }}>{row.genre}</text>
                  {dimensions.map(([key], col) => {
                    const value = row.delta[key];
                    const opacity = Math.min(0.88, Math.max(0.06, Math.abs(value) / 9.5));
                    return (
                      <Group key={key} left={col * 138}>
                        <Bar x={0} y={0} width={132} height={44} rx={4} fill={value >= 0 ? color : blueColor} fillOpacity={opacity} />
                        <text x={66} y={22} dy="0.33em" textAnchor="middle" style={{ fill: opacity >= 0.48 ? '#fff' : 'currentColor', fontSize: 18, fontWeight: Math.abs(value) >= 4 ? 700 : 500 }}>
                          {value > 0 ? '+' : ''}{value.toFixed(1)}
                        </text>
                      </Group>
                    );
                  })}
                </Group>
              ))}
              <rect x={focus * 138 - 2} y={-3} width={136} height={rows.length * 47 + 3} rx={6} fill="none" stroke={color} strokeWidth={2.5} />
            </Group>
          </Chart>
        </figure>
        <aside className={c.insights}>
          {praise ? <>
            <div><strong>运动和科幻最明显</strong><p>夸设定、立意有新意的理由，在运动竞技类多了 <strong>10.0 个百分点</strong>，在科幻机战类多了 <strong>9.0 个百分点</strong>。</p></div>
            <div><strong>校园恋爱也有变化</strong><p>同样写好评，夸新意多了 5.1 个百分点，夸角色和感情少了 2.3 个百分点。</p></div>
            <p className={c.transition}>换到给低分的人，他们更常提哪一方面？</p>
          </> : <>
            <div><strong>校园恋爱类，四分之一指向角色</strong><p>批评角色和感情线的理由占比从 21.1% 升到 26.0%，多了 <strong>4.9 个百分点</strong>。</p></div>
            <div><strong>催泪剧情类是个例外</strong><p>角色批评的占比少了 1.1 个百分点，剧情节奏的占比多了 4.9 个百分点。</p></div>
            <p className={c.transition}>会不会是几部热门动画的短评太多，拉高了占比？我们一部部看。</p>
          </>}
        </aside>
      </div>
    </AnalysisPage>
  );
}
