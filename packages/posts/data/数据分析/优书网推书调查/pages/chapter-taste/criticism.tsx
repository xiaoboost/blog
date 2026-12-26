import { ContentPage } from '../../components/content-page';
import { accentColor as ochre, secondaryColor as jade } from '../constants';
import k from './cases.json';
import { c, Quote, starPalette } from './common';
import eraA25 from './era-a25.json';
import opinions from './opinions-a25.json';

const starLabels = starPalette.map(star => star.label);
const contentOrder = ['剧情', '人物', '文笔与风格', '题材与设定', '逻辑与智力', '节奏与篇幅', '感情戏', '主题立意'];
const tailOrder = ['连载状态', '结局'];
// 全站小蝴蝶条刻度与热力图共用平方根刻度（批评与夸赞共享同一上限，相同数字永远同深浅）。
const overallScale = Math.ceil(Math.max(...opinions.groups.flatMap(g => [g.neg[0], g.pos[0]])));
const heatMax = Math.ceil(Math.max(...opinions.groups.flatMap(g => [...g.neg.slice(1), ...g.pos.slice(1)])));

function heatBg(color: string, value: number) {
  if (value < 0.05) return 'transparent';
  const ratio = Math.pow(Math.min(value, heatMax) / heatMax, 0.62);
  // 最高控制在 64%，保证亮/暗色模式下文字都保持高对比度，同时拉开低中段与高段的明暗层次。
  const mix = Math.round(ratio * 64);
  return `color-mix(in srgb, ${color} ${mix}%, transparent)`;
}

function heatCell(value: number) {
  if (value < 0.05) return '·';
  return value.toFixed(1) + '%';
}

export function ReviewOpinions() {
  const byName = new Map(opinions.groups.map(g => [g.name, g]));
  const rows = [...contentOrder, ...tailOrder].map(name => byName.get(name)!).filter(Boolean);

  return (
    <ContentPage
      label="第四节 · 甲之仙草，乙之毒草"
      title="从一星到五星，大家都在夸什么、骂什么？"
      lead="46 万条书评按抽样比例还原。同一条书评里既夸配角又骂主角，就在「人物」两边各算一次。"
      closing={(
        <p>
          一星骂得最多的是<strong>人物</strong>，二星反超成<strong>剧情</strong>。可这是十几年混在一起看——拆开来，这十年大家挑的毛病变了吗？
        </p>
      )}
      note="从 158 万条带星书评中分层抽样 46 万条，遮去星级、日期与书名后由语言模型盲标具体褒贬方面，再按时期、星级与字数权重还原。"
    >
      <div className={c.opinionMatrix} id="reading-opinions">
        <div className={c.matrixMeta}>
          <div className={c.heatScale} aria-label={`热力图色阶共用 0% 至 ${heatMax}% 刻度`}>
            <span>同刻度色阶</span>
            {[0, 2, 8, 16, 28].map(v => (
              <span key={v} className={c.heatSwatch}>
                <i style={{ background: heatBg(ochre, v) }} />
                <i style={{ background: heatBg(jade, v) }} />
                <b>{v}%</b>
              </span>
            ))}
          </div>
        </div>
        <div className={c.matrixHead}>
          <span>方面</span>
          <div className={c.matrixOverallHead}>
            <b>批评</b>
            <span>全站</span>
            <b>夸赞</b>
          </div>
          <div className={c.matrixStarGroup} data-tone="neg">
            <b>批评 · 按星级</b>
            <div>{starLabels.map(s => <span key={s}>{s}</span>)}</div>
          </div>
          <div className={c.matrixStarGroup} data-tone="pos">
            <b>夸赞 · 按星级</b>
            <div>{starLabels.map(s => <span key={s}>{s}</span>)}</div>
          </div>
        </div>
        {rows.map(({ name, neg, pos }) => (
          <div
            className={c.matrixRow}
            data-before-split={name === contentOrder.at(-1) || undefined}
            data-split={name === tailOrder[0] || undefined}
            key={name}
          >
            <span className={c.matrixName}>{name}</span>
            <div className={c.matrixButterfly}>
              <div>
                <i style={{ width: (100 * neg[0] / overallScale) + '%' }} />
                <b>{neg[0].toFixed(1)}%</b>
              </div>
              <div>
                <i style={{ width: (100 * pos[0] / overallScale) + '%' }} />
                <b>{pos[0].toFixed(1)}%</b>
              </div>
            </div>
            <div className={c.matrixHeat}>
              {neg.slice(1).map((v, i) => (
                <span
                  key={i}
                  data-dim={v < 0.5 || undefined}
                  data-strong={v >= 12 || undefined}
                  style={{ background: heatBg(ochre, v) }}
                >
                  {heatCell(v)}
                </span>
              ))}
            </div>
            <div className={c.matrixHeat}>
              {pos.slice(1).map((v, i) => (
                <span
                  key={i}
                  data-dim={v < 0.5 || undefined}
                  data-strong={v >= 12 || undefined}
                  style={{ background: heatBg(jade, v) }}
                >
                  {heatCell(v)}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ContentPage>
  );
}

function History({ words }: { words: boolean }) {
  const { p48 } = eraA25;
  const scale = words ? 100 : 8;
  const ticks = words ? [0, 50, 100] : [0, 4, 8];
  const ypos = (n: number) => 264 - 237 * n / scale;
  const series = words ? [p48.poison, p48.word] : [p48.oneFix, p48.twoFix];
  const names = words ? ['「剧毒」', '「降智」'] : ['一星', '二星'];
  const xs = [88, 273, 458, 643];
  const unit = words ? '' : '%';
  return (
    <div className={c.history}>
      <h3>{words ? '每千条一星书评中用过该词的条数' : '批评人物智力表现的占比'}</h3>
      <svg viewBox="0 0 810 338" role="img" aria-label={names.map((s, i) => s + series[i].map(n => n.toFixed(1) + unit).join('、')).join('。')}>
        {ticks.map(n => (
          <g key={n}>
            <text x="52" y={ypos(n) + 8} textAnchor="end" opacity=".62">{n}{unit}</text>
            <line x1="68" x2="676" y1={ypos(n)} y2={ypos(n)} stroke="currentColor" opacity=".15" />
          </g>
        ))}
        {p48.eras.map((t, i) => <text key={t} x={xs[i]} y="326" textAnchor="middle">{t}</text>)}
        {series.map((v, i) => (
          <g key={i} fill={i ? jade : ochre}>
            <polyline points={v.map((n, j) => [xs[j], ypos(n)].join(',')).join(' ')} fill="none" stroke={i ? jade : ochre} strokeWidth="4" />
            {v.map((n, j) => {
              const above = words ? !i : (j < 2 ? Boolean(i) : !i);
              return (
                <g key={j}>
                  <circle cx={xs[j]} cy={ypos(n)} r="6" />
                  <text x={xs[j]} y={ypos(n) + (above ? -14 : 32)} textAnchor="middle" fontWeight="600">{n.toFixed(1)}{unit}</text>
                </g>
              );
            })}
            <text x="688" y={ypos(v[3]) + (words ? (i ? 14 : -4) : (i ? 18 : -4))} fontWeight="600">{names[i]}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function Vocabulary() {
  return (
    <ContentPage
      label="第四节 · 十四年的变化"
      title="词换了一茬，骂的真变了吗？"
      lead="《儒道至圣》下面有两条隔了七年的一星书评，都嫌反派太笨，说法却完全不同。只数流行词，容易把换词当成口味变了。"
      closing={(
        <p>
          后两期一星里用「降智」的近乎翻倍，批评智力表现却从 <strong>6.1% 略降至 5.5%</strong>。<br />
          剥掉换词这层壳，这十来年真正变了的是什么呢？
        </p>
      )}
    >
      <div className={c.historyGrid}>
        <div>
          <Quote review={k.old} size={30} mark="反派0" />
          <History words />
        </div>
        <div>
          <Quote review={k.new} size={27} mark="反派永远降智" />
          <History words={false} />
        </div>
      </div>
    </ContentPage>
  );
}
