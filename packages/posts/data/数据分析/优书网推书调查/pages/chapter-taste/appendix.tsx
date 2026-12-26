import { Section } from '@blog/mdx-slide';
import { formatNumber } from '../data';
import sharedStyles from '../shared.jss';
import styles from './appendix.jss';
import data from './polarization-all.json';

const c = styles.classes;
const tierDefs = [
  { id: 0, label: '50–99 人', size: 7, opacity: 0.28 },
  { id: 1, label: '100–299 人', size: 10, opacity: 0.46 },
  { id: 2, label: '300 人及以上', size: 13, opacity: 0.78 },
] as const;

export function FullPolarization() {
  return (
    <Section id="reading-polarization" chapter title="附录 · 全站小说评分分布" className={sharedStyles.classes.page}>
      <div className={c.stage} data-polarization-explorer="" data-slide-interactive="">
        <canvas width={2920} height={2008} aria-label="全站 5,988 本小说平均星级与评分标准差交互散点图，支持缩放平移、按评分人数分档筛选与搜索" />

        <div className={c.topBar}>
          <div className={c.search}>
            <input
              type="search"
              data-pol-search=""
              placeholder={`搜 ${formatNumber(data.total)} 本书名或作者…`}
              aria-label={`在全站 ${formatNumber(data.total)} 本书中搜索书名或作者`}
            />
            <div className={c.dropdown} data-pol-results="" hidden />
          </div>

          <div className={c.tiers} role="group" aria-label="按评分人数分档筛选">
            {tierDefs.map(t => (
              <button key={t.id} type="button" data-tier={t.id} aria-pressed="true">
                <i style={{ width: t.size, height: t.size, opacity: t.opacity }} />
                {t.label}
              </button>
            ))}
          </div>

          <div className={c.actions}>
            <button type="button" data-pol-action="clear" disabled>取消选择</button>
            <button type="button" data-pol-action="reset">复位</button>
          </div>
        </div>

        <div className={c.hint}>滚轮缩放 · 拖拽平移 · 悬停预览 · 单击选中书目</div>

        <aside className={c.inspector} data-pol-inspector="" aria-live="polite">
          <header>
            <div className="headRow">
              <h3>全站 {formatNumber(data.total)} 本小说</h3>
            </div>
            <div className="subLine">至少 50 人留下带星书评 · 每人每书取末条</div>
          </header>
        </aside>
      </div>
    </Section>
  );
}
