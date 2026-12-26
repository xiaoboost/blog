import type { ReactNode } from 'react';
import { accentColor, secondaryColor } from '../constants';
import styles from './style.jss';

export const c = styles.classes;
export interface Review {
  id?: string;
  title: string;
  name: string;
  stars: number;
  date: string;
  text: string;
}

export const starPalette = [
  { label: '一星', color: accentColor, opacity: 0.95 },
  { label: '二星', color: accentColor, opacity: 0.48 },
  { label: '三星', color: 'currentColor', opacity: 0.16 },
  { label: '四星', color: secondaryColor, opacity: 0.56 },
  { label: '五星', color: secondaryColor, opacity: 0.95 },
] as const;

export function Stars({ n }: { n: number }) {
  return <span className={c.stars} aria-label={n + ' 星'}>{'★'.repeat(n)}<i>{'★'.repeat(5 - n)}</i></span>;
}

export function StarStrip({ stars, label }: { stars: readonly number[]; label: string }) {
  const sum = stars.reduce((a, b) => a + b, 0) || 1;
  return (
    <div className={c.starStrip} role="img" aria-label={label + '，一至五星分别占 ' + stars.map(n => (n * 100 / sum).toFixed(1) + '%').join('、')}>
      {stars.map((cnt, i) => (
        <i key={i} style={{ width: `${100 * cnt / sum}%`, background: starPalette[i].color, opacity: starPalette[i].opacity }} />
      ))}
    </div>
  );
}

/** 用原评首尾定位摘录。改动原始数据时，避免因截取位置过期而悄悄改了引文。 */
export function passage(r: Review, start = '', end = '') {
  const a = start ? r.text.indexOf(start) : 0;
  const b = end ? r.text.indexOf(end, a) : r.text.length;
  if (a < 0 || b < a) throw new Error('找不到书评摘录 ' + r.title + ' ' + start + ' ' + end);
  return r.text.slice(a, b + end.length);
}

export function Quote({ review, start, end, mark, title, size, children }: {
  review: Review; start?: string; end?: string; mark?: string; title?: boolean; size?: number; children?: ReactNode;
}) {
  const excerpt = passage(review, start, end);
  const at = mark ? excerpt.indexOf(mark) : -1;
  if (mark && at === -1) throw new Error('摘录中缺少标注 ' + review.title + ' ' + mark);
  return (
    <figure className={c.quote} data-review={review.id}>
      <figcaption>
        <b>{review.name}</b><Stars n={review.stars} />
        {title && <span>《{review.title}》</span>}
        <time>{review.date}</time>
      </figcaption>
      <blockquote style={{ fontSize: size }}>
        {children ?? (mark && at >= 0
          ? <>{excerpt.slice(0, at)}<strong>{mark}</strong>{excerpt.slice(at + mark.length)}</>
          : excerpt)}
      </blockquote>
    </figure>
  );
}
