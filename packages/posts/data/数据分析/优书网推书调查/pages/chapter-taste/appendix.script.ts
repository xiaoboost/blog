import { ModuleLoader } from '@blog/context/web';
import { accentColor as ochre, secondaryColor as jade } from '../constants';
import data from './polarization-all.json';

interface BookRecord {
  idx: number;
  title: string;
  author: string;
  search: string;
  stars: readonly number[];
  n: number;
  mean: number;
  std: number;
  tier: 0 | 1 | 2;
  extremePct: number;
}

const starMeta = [
  { label: '一星', color: ochre, opacity: 0.95 },
  { label: '二星', color: ochre, opacity: 0.48 },
  { label: '三星', color: 'currentColor', opacity: 0.16 },
  { label: '四星', color: jade, opacity: 0.56 },
  { label: '五星', color: jade, opacity: 0.95 },
] as const;

const tierLabels = ['50–99 人', '100–299 人', '300 人及以上'] as const;

const landmarkTitles = [
  '道法虚空',
  '数理之书',
  '奇洛李维斯回信',
  '星球博物馆',
  '芝加哥1990',
  '临高启明',
  '恶魔囚笼',
  '晚明',
  '当外神降临异界之时',
];

let cachedBooks: BookRecord[] | null = null;
function getBooks(): BookRecord[] {
  if (cachedBooks) return cachedBooks;
  const titles = data.titles.split('\n');
  const authors = data.authors.split('\n');
  const rawStars = data.stars;
  const list: BookRecord[] = new Array(titles.length);
  for (let i = 0; i < titles.length; i++) {
    const s = rawStars[i];
    const n = s[0] + s[1] + s[2] + s[3] + s[4];
    const mean = (s[0] + 2 * s[1] + 3 * s[2] + 4 * s[3] + 5 * s[4]) / n;
    let sumSq = 0;
    for (let k = 0; k < 5; k++) {
      const diff = k + 1 - mean;
      sumSq += s[k] * diff * diff;
    }
    const std = Math.sqrt(sumSq / (n - 1));
    const tier: 0 | 1 | 2 = n >= 300 ? 2 : n >= 100 ? 1 : 0;
    list[i] = {
      idx: i,
      title: titles[i],
      author: authors[i],
      search: (titles[i] + ' ' + authors[i]).toLowerCase(),
      stars: s,
      n,
      mean,
      std,
      tier,
      extremePct: ((s[0] + s[4]) * 100) / n,
    };
  }
  cachedBooks = list;
  return list;
}

function fmt(n: number) {
  return n.toLocaleString('en-US');
}

function makeStrip(stars: readonly number[], n: number, className: string) {
  const el = document.createElement('div');
  el.className = className;
  for (let k = 0; k < 5; k++) {
    const bar = document.createElement('i');
    bar.style.width = `${(stars[k] * 100) / n}%`;
    bar.style.background = starMeta[k].color;
    bar.style.opacity = String(starMeta[k].opacity);
    el.append(bar);
  }
  return el;
}

function bindExplorer(root: HTMLElement, signal: AbortSignal) {
  const books = getBooks();
  const landmarkIdx = landmarkTitles
    .map(t => books.findIndex(b => b.title === t))
    .filter(i => i >= 0);

  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  const searchInput = root.querySelector<HTMLInputElement>('[data-pol-search]')!;
  const dropdown = root.querySelector<HTMLElement>('[data-pol-results]')!;
  const tierButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-tier]'));
  const clearBtn = root.querySelector<HTMLButtonElement>('[data-pol-action="clear"]')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-pol-action="reset"]')!;
  const inspector = root.querySelector<HTMLElement>('[data-pol-inspector]')!;

  const CW = 1460;
  const CH = 1004;
  const padL = 96;
  const padR = 54;
  const padT = 44;
  const padB = 92;
  const plotW = CW - padL - padR;
  const plotH = CH - padT - padB;

  const domainX0 = 0.92;
  const domainX1 = 5.08;
  const domainY0 = -0.05;
  const domainY1 = 2.05;

  let vx0 = domainX0;
  let vx1 = domainX1;
  let vy0 = domainY0;
  let vy1 = domainY1;

  const activeTiers = [true, true, true];
  let selectedIdx = -1;
  let hoverIdx = -1;
  let listMode: 'std' | 'steady' | 'hot' = 'std';

  let dragging = false;
  let moved = false;
  let downX = 0;
  let downY = 0;
  let startVx0 = vx0;
  let startVx1 = vx1;
  let startVy0 = vy0;
  let startVy1 = vy1;

  const toScreenX = (mean: number) => padL + ((mean - vx0) / (vx1 - vx0)) * plotW;
  const toScreenY = (std: number) => padT + plotH - ((std - vy0) / (vy1 - vy0)) * plotH;
  const toDataX = (sx: number) => vx0 + ((sx - padL) / plotW) * (vx1 - vx0);
  const toDataY = (sy: number) => vy0 + ((padT + plotH - sy) / plotH) * (vy1 - vy0);
  const currentZoom = () => (domainX1 - domainX0) / (vx1 - vx0);

  function clampView() {
    const spanX = Math.max((domainX1 - domainX0) / 16, Math.min(domainX1 - domainX0, vx1 - vx0));
    const spanY = Math.max((domainY1 - domainY0) / 16, Math.min(domainY1 - domainY0, vy1 - vy0));
    if (vx0 < domainX0) { vx0 = domainX0; vx1 = domainX0 + spanX; }
    if (vx1 > domainX1) { vx1 = domainX1; vx0 = domainX1 - spanX; }
    if (vy0 < domainY0) { vy0 = domainY0; vy1 = domainY0 + spanY; }
    if (vy1 > domainY1) { vy1 = domainY1; vy0 = domainY1 - spanY; }
  }

  function niceStep(span: number, targetTicks: number) {
    const raw = span / targetTicks;
    const candidates = [0.05, 0.1, 0.2, 0.25, 0.5, 1];
    return candidates.find(s => s >= raw) ?? 1;
  }

  function visibleBooks() {
    return books.filter(b => activeTiers[b.tier]);
  }

  function draw() {
    if (!ctx) return;
    const style = getComputedStyle(canvas);
    const ink = style.color;
    const bg = getComputedStyle(root).backgroundColor;
    const isDark = Number(ink.match(/\d+/)?.[0]) > 160;
    const focusColor = isDark ? '#e7a576' : ochre;

    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, CW, CH);

    const stepX = niceStep(vx1 - vx0, 8);
    const stepY = niceStep(vy1 - vy0, 6);
    const decX = stepX < 0.1 ? 2 : stepX < 1 ? 1 : 0;
    const decY = stepY < 0.1 ? 2 : 1;

    // 坐标网格
    ctx.font = '21px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 1;
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;

    const firstX = Math.ceil(Math.max(1, vx0) / stepX) * stepX;
    for (let x = firstX; x <= Math.min(5, vx1) + 1e-6; x += stepX) {
      const sx = toScreenX(x);
      if (sx < padL - 1 || sx > padL + plotW + 1) continue;
      ctx.globalAlpha = 0.11;
      ctx.beginPath();
      ctx.moveTo(sx, padT);
      ctx.lineTo(sx, padT + plotH);
      ctx.stroke();
      ctx.globalAlpha = 0.68;
      ctx.textAlign = 'center';
      ctx.fillText(x.toFixed(decX), sx, padT + plotH + 26);
    }

    const firstY = Math.ceil(Math.max(0, vy0) / stepY) * stepY;
    for (let y = firstY; y <= Math.min(2, vy1) + 1e-6; y += stepY) {
      const sy = toScreenY(y);
      if (sy < padT - 1 || sy > padT + plotH + 1) continue;
      ctx.globalAlpha = 0.11;
      ctx.beginPath();
      ctx.moveTo(padL, sy);
      ctx.lineTo(padL + plotW, sy);
      ctx.stroke();
      ctx.globalAlpha = 0.68;
      ctx.textAlign = 'right';
      ctx.fillText(y.toFixed(decY), padL - 14, sy);
    }

    // 轴标题
    ctx.globalAlpha = 0.72;
    ctx.font = '21px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('评分标准差', padL, 22);
    ctx.textAlign = 'right';
    ctx.fillText('平均星级', padL + plotW, padT + plotH + 62);

    // 绘图区裁剪，按 50-99 -> 100-299 -> 300+ 从浅到深逐层绘制
    const zoom = currentZoom();
    const rScale = Math.min(1.65, Math.sqrt(zoom));
    const tierRadii = [2.1 * rScale, 3.0 * rScale, 4.4 * rScale];
    const tierAlphas = isDark ? [0.26, 0.42, 0.74] : [0.22, 0.38, 0.66];

    ctx.save();
    ctx.beginPath();
    ctx.rect(padL, padT, plotW, plotH);
    ctx.clip();

    for (let t = 0; t < 3; t++) {
      if (!activeTiers[t]) continue;
      const r = tierRadii[t];
      ctx.fillStyle = jade;
      ctx.globalAlpha = tierAlphas[t];
      for (let i = 0; i < books.length; i++) {
        const b = books[i];
        if (b.tier !== t) continue;
        if (b.mean < vx0 - 0.1 || b.mean > vx1 + 0.1 || b.std < vy0 - 0.1 || b.std > vy1 + 0.1) continue;
        const sx = toScreenX(b.mean);
        const sy = toScreenY(b.std);
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 默认地标标注（缩放在 2x 内且不与当前选中/悬停重叠）
    if (zoom < 2.2) {
      const placed: [number, number, number, number][] = [];
      ctx.globalAlpha = 0.85;
      ctx.font = '20px sans-serif';
      for (const idx of landmarkIdx) {
        if (idx === selectedIdx || idx === hoverIdx) continue;
        const b = books[idx];
        if (!activeTiers[b.tier]) continue;
        const sx = toScreenX(b.mean);
        const sy = toScreenY(b.std);
        if (sx < padL + 10 || sx > padL + plotW - 10 || sy < padT + 10 || sy > padT + plotH - 10) continue;
        const tw = ctx.measureText(b.title).width;
        const leftSide = sx > padL + plotW * 0.72 || b.title === '数理之书';
        const lx = leftSide ? sx - 12 - tw : sx + 12;
        const ly = sy - 12;
        const box: [number, number, number, number] = [lx - 4, ly - 13, lx + tw + 4, ly + 13];
        if (placed.some(p => !(box[2] < p[0] || box[0] > p[2] || box[3] < p[1] || box[1] > p[3]))) continue;
        placed.push(box);

        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(leftSide ? sx - 10 : sx + 10, ly);
        ctx.stroke();

        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = bg;
        ctx.fillRect(lx - 3, ly - 12, tw + 6, 24);
        ctx.fillStyle = ink;
        ctx.textAlign = 'left';
        ctx.fillText(b.title, lx, ly);
      }
    }

    // 选中书目：十字辅助线 + 强调圆环 + 固定标签
    if (selectedIdx >= 0 && activeTiers[books[selectedIdx].tier]) {
      const b = books[selectedIdx];
      const sx = toScreenX(b.mean);
      const sy = toScreenY(b.std);

      ctx.save();
      ctx.strokeStyle = focusColor;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sx, padT + plotH);
      ctx.lineTo(sx, sy);
      ctx.lineTo(padL, sy);
      ctx.stroke();
      ctx.restore();

      ctx.globalAlpha = 1;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = focusColor;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = focusColor;
      ctx.beginPath();
      ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
      ctx.fill();

      const tag = `《${b.title}》`;
      ctx.font = '600 22px sans-serif';
      const tw = ctx.measureText(tag).width;
      const px = Math.max(padL + 10, Math.min(padL + plotW - tw - 24, sx - tw / 2 - 8));
      const py = sy - 44 < padT + 8 ? sy + 18 : sy - 44;
      ctx.fillStyle = bg;
      ctx.fillRect(px, py, tw + 16, 32);
      ctx.strokeStyle = focusColor;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(px, py, tw + 16, 32);
      ctx.fillStyle = focusColor;
      ctx.textAlign = 'left';
      ctx.fillText(tag, px + 8, py + 16);
    }

    // 悬停提示卡
    if (hoverIdx >= 0 && hoverIdx !== selectedIdx && activeTiers[books[hoverIdx].tier]) {
      const b = books[hoverIdx];
      const sx = toScreenX(b.mean);
      const sy = toScreenY(b.std);

      ctx.globalAlpha = 1;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
      ctx.stroke();

      const line1 = `《${b.title}》`;
      const line2 = `均星 ${b.mean.toFixed(2)} · 标准差 ${b.std.toFixed(2)} · ${fmt(b.n)} 人`;
      ctx.font = '600 21px sans-serif';
      const w1 = ctx.measureText(line1).width;
      ctx.font = '18px sans-serif';
      const w2 = ctx.measureText(line2).width;
      const bw = Math.max(w1, w2) + 28;
      const bh = 62;
      let bx = sx + 16;
      if (bx + bw > padL + plotW - 8) bx = sx - bw - 16;
      let by = sy - bh - 12;
      if (by < padT + 8) by = sy + 16;

      ctx.fillStyle = bg;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, bw, bh);

      ctx.globalAlpha = 1;
      ctx.fillStyle = ink;
      ctx.textAlign = 'left';
      ctx.font = '600 21px sans-serif';
      ctx.fillText(line1, bx + 14, by + 21);
      ctx.globalAlpha = 0.72;
      ctx.font = '18px sans-serif';
      ctx.fillText(line2, bx + 14, by + 46);
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function renderInspector() {
    clearBtn.disabled = selectedIdx < 0;
    const vis = visibleBooks();

    if (selectedIdx >= 0 && activeTiers[books[selectedIdx].tier]) {
      const b = books[selectedIdx];
      let stdRank = 1;
      let meanRank = 1;
      for (const other of vis) {
        if (other.std > b.std) stdRank++;
        if (other.mean > b.mean) meanRank++;
      }

      const header = document.createElement('header');
      const headRow = document.createElement('div');
      headRow.className = 'headRow';
      const h3 = document.createElement('h3');
      h3.textContent = `《${b.title}》`;
      headRow.append(h3);

      const sub = document.createElement('div');
      sub.className = 'subLine';
      sub.textContent = `${b.author || '佚名'}　·　${tierLabels[b.tier]}`;
      header.append(headRow, sub);

      const metrics = document.createElement('div');
      metrics.className = 'metrics';
      const mItems: [string, string, boolean][] = [
        ['评分人数', `${fmt(b.n)} 人`, false],
        ['平均星级', `${b.mean.toFixed(2)} 星`, false],
        ['评分标准差', b.std.toFixed(2), true],
        ['一星与五星合计', `${b.extremePct.toFixed(1)}%`, true],
      ];
      for (const [k, v, accent] of mItems) {
        const cell = document.createElement('div');
        const sp = document.createElement('span');
        sp.textContent = k;
        const val = document.createElement('b');
        val.textContent = v;
        if (accent) val.className = 'accent';
        cell.append(sp, val);
        metrics.append(cell);
      }

      const rankNote = document.createElement('div');
      rankNote.className = 'rankNote';
      rankNote.innerHTML = `当前筛选的 <b>${fmt(vis.length)}</b> 本书中，分散度排第 <b>${fmt(stdRank)}</b>，平均星级排第 <b>${fmt(meanRank)}</b>。`;

      const distTitle = document.createElement('div');
      distTitle.className = 'sectionTitle';
      distTitle.textContent = '一至五星分布';

      const strip = makeStrip(b.stars, b.n, 'strip');

      const starRows = document.createElement('div');
      starRows.className = 'starRows';
      for (let k = 0; k < 5; k++) {
        const pct = (b.stars[k] * 100) / b.n;
        const row = document.createElement('div');
        row.className = 'sRow';
        const lb = document.createElement('span');
        lb.textContent = starMeta[k].label;
        const track = document.createElement('div');
        track.className = 'track';
        const fill = document.createElement('i');
        fill.style.width = `${pct}%`;
        fill.style.background = starMeta[k].color;
        fill.style.opacity = String(starMeta[k].opacity);
        track.append(fill);
        const pNode = document.createElement('b');
        pNode.textContent = `${pct.toFixed(1)}%`;
        const cNode = document.createElement('small');
        cNode.textContent = `${fmt(b.stars[k])} 人`;
        row.append(lb, track, pNode, cNode);
        starRows.append(row);
      }

      const nearTitle = document.createElement('div');
      nearTitle.className = 'sectionTitle';
      nearTitle.textContent = '图上位置相近的小说';

      const neighbors = vis
        .filter(o => o.idx !== b.idx)
        .map(o => ({ o, d: ((o.mean - b.mean) / 4) ** 2 + ((o.std - b.std) / 2) ** 2 }))
        .sort((a, z) => a.d - z.d)
        .slice(0, 5);

      const nearList = document.createElement('div');
      nearList.className = 'list';
      for (const { o } of neighbors) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const t = document.createElement('span');
        t.className = 'title';
        t.textContent = `《${o.title}》`;
        const st = document.createElement('span');
        st.className = 'stat';
        st.textContent = `${o.mean.toFixed(2)}★ · σ ${o.std.toFixed(2)} · ${fmt(o.n)}人`;
        btn.append(t, st, makeStrip(o.stars, o.n, 'miniStrip'));
        btn.addEventListener('click', () => selectBook(o.idx, true), { signal });
        nearList.append(btn);
      }

      inspector.replaceChildren(header, metrics, rankNote, distTitle, strip, starRows, nearTitle, nearList);
      inspector.scrollTop = 0;
      return;
    }

    // 概览榜单模式
    const allOn = activeTiers.every(Boolean);
    const header = document.createElement('header');
    const headRow = document.createElement('div');
    headRow.className = 'headRow';
    const h3 = document.createElement('h3');
    h3.textContent = allOn ? `全站 ${fmt(books.length)} 本小说` : `当前筛选 ${fmt(vis.length)} 本小说`;
    headRow.append(h3);
    const sub = document.createElement('div');
    sub.className = 'subLine';
    sub.textContent = '至少 50 人留下带星书评 · 每人每书取末条';
    header.append(headRow, sub);

    const tierSummary = document.createElement('div');
    tierSummary.className = 'tierSummary';
    for (let t = 0; t < 3; t++) {
      const cell = document.createElement('div');
      cell.dataset.off = String(!activeTiers[t]);
      const sp = document.createElement('span');
      sp.textContent = tierLabels[t];
      const bNode = document.createElement('b');
      bNode.textContent = `${fmt(data.tiers[t])} 本`;
      cell.append(sp, bNode);
      tierSummary.append(cell);
    }

    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', '快捷榜单');
    const tabDefs: [typeof listMode, string][] = [
      ['std', '评分最分散'],
      ['steady', '最稳高分'],
      ['hot', '评分最多'],
    ];
    for (const [key, label] of tabDefs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.setAttribute('aria-pressed', String(listMode === key));
      btn.addEventListener('click', () => {
        listMode = key;
        renderInspector();
      }, { signal });
      tabs.append(btn);
    }

    let ranked: BookRecord[];
    if (listMode === 'std') {
      ranked = vis.slice(0, 13);
    }
    else if (listMode === 'steady') {
      ranked = vis.filter(b => b.mean >= 4).sort((a, z) => a.std - z.std || z.n - a.n).slice(0, 13);
    }
    else {
      ranked = [...vis].sort((a, z) => z.n - a.n).slice(0, 13);
    }

    const list = document.createElement('div');
    list.className = 'list';
    for (const b of ranked) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const t = document.createElement('span');
      t.className = 'title';
      t.textContent = `《${b.title}》`;
      const st = document.createElement('span');
      st.className = 'stat';
      st.textContent = listMode === 'hot'
        ? `${fmt(b.n)}人 · ${b.mean.toFixed(2)}★`
        : `${b.mean.toFixed(2)}★ · σ ${b.std.toFixed(2)} · ${fmt(b.n)}人`;
      btn.append(t, st, makeStrip(b.stars, b.n, 'miniStrip'));
      btn.addEventListener('click', () => selectBook(b.idx, true), { signal });
      list.append(btn);
    }

    inspector.replaceChildren(header, tierSummary, tabs, list);
  }

  function selectBook(idx: number, ensureVisible = false) {
    selectedIdx = idx;
    if (idx >= 0) {
      const b = books[idx];
      if (!activeTiers[b.tier]) {
        activeTiers[b.tier] = true;
        tierButtons[b.tier].setAttribute('aria-pressed', 'true');
      }
      if (ensureVisible && currentZoom() > 1.05) {
        const marginX = (vx1 - vx0) * 0.1;
        const marginY = (vy1 - vy0) * 0.1;
        if (b.mean < vx0 + marginX || b.mean > vx1 - marginX || b.std < vy0 + marginY || b.std > vy1 - marginY) {
          const halfX = (vx1 - vx0) / 2;
          const halfY = (vy1 - vy0) / 2;
          vx0 = b.mean - halfX;
          vx1 = b.mean + halfX;
          vy0 = b.std - halfY;
          vy1 = b.std + halfY;
          clampView();
        }
      }
    }
    renderInspector();
    draw();
  }

  function getScreenXY(e: MouseEvent | WheelEvent) {
    const rect = canvas.getBoundingClientRect();
    return [((e.clientX - rect.left) / rect.width) * CW, ((e.clientY - rect.top) / rect.height) * CH] as const;
  }

  function hitTest(sx: number, sy: number) {
    if (sx < padL || sx > padL + plotW || sy < padT || sy > padT + plotH) return -1;
    const maxR = 16;
    let best = -1;
    let bestScore = Infinity;
    for (let i = 0; i < books.length; i++) {
      const b = books[i];
      if (!activeTiers[b.tier]) continue;
      if (b.mean < vx0 - 0.1 || b.mean > vx1 + 0.1 || b.std < vy0 - 0.1 || b.std > vy1 + 0.1) continue;
      const dx = toScreenX(b.mean) - sx;
      const dy = toScreenY(b.std) - sy;
      const d = Math.hypot(dx, dy);
      if (d <= maxR) {
        const score = d - b.tier * 1.4;
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      }
    }
    return best;
  }

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const [sx, sy] = getScreenXY(e);
    if (sx < padL || sx > padL + plotW || sy < padT || sy > padT + plotH) return;
    const cx = toDataX(sx);
    const cy = toDataY(sy);
    const factor = e.deltaY < 0 ? 1 / 1.28 : 1.28;
    const nextSpanX = Math.max((domainX1 - domainX0) / 16, Math.min(domainX1 - domainX0, (vx1 - vx0) * factor));
    const nextSpanY = Math.max((domainY1 - domainY0) / 16, Math.min(domainY1 - domainY0, (vy1 - vy0) * factor));
    const rx = (sx - padL) / plotW;
    const ry = (padT + plotH - sy) / plotH;
    vx0 = cx - rx * nextSpanX;
    vx1 = vx0 + nextSpanX;
    vy0 = cy - ry * nextSpanY;
    vy1 = vy0 + nextSpanY;
    clampView();
    draw();
  }, { signal, passive: false });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const [sx, sy] = getScreenXY(e);
    dragging = true;
    moved = false;
    downX = sx;
    downY = sy;
    startVx0 = vx0;
    startVx1 = vx1;
    startVy0 = vy0;
    startVy1 = vy1;
    canvas.dataset.dragging = 'true';
    canvas.setPointerCapture(e.pointerId);
  }, { signal });

  canvas.addEventListener('pointermove', (e) => {
    const [sx, sy] = getScreenXY(e);
    if (dragging) {
      const dx = sx - downX;
      const dy = sy - downY;
      if (Math.hypot(dx, dy) > 5) moved = true;
      const shiftX = (dx / plotW) * (startVx1 - startVx0);
      const shiftY = (dy / plotH) * (startVy1 - startVy0);
      vx0 = startVx0 - shiftX;
      vx1 = startVx1 - shiftX;
      vy0 = startVy0 + shiftY;
      vy1 = startVy1 + shiftY;
      clampView();
      hoverIdx = -1;
      canvas.dataset.hover = 'false';
      draw();
      return;
    }
    const hit = hitTest(sx, sy);
    if (hit !== hoverIdx) {
      hoverIdx = hit;
      canvas.dataset.hover = String(hit >= 0);
      draw();
    }
  }, { signal });

  canvas.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    canvas.dataset.dragging = 'false';
    if (!moved) {
      const [sx, sy] = getScreenXY(e);
      const hit = hitTest(sx, sy);
      if (hit >= 0) selectBook(hit);
      else if (selectedIdx >= 0) selectBook(-1);
    }
  }, { signal });

  canvas.addEventListener('pointerleave', () => {
    if (!dragging && hoverIdx >= 0) {
      hoverIdx = -1;
      canvas.dataset.hover = 'false';
      draw();
    }
  }, { signal });

  // 档位筛选
  tierButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const activeCount = activeTiers.filter(Boolean).length;
      if (activeTiers[idx] && activeCount === 1) {
        activeTiers[0] = activeTiers[1] = activeTiers[2] = true;
      }
      else {
        activeTiers[idx] = !activeTiers[idx];
      }
      tierButtons.forEach((b, j) => b.setAttribute('aria-pressed', String(activeTiers[j])));
      if (selectedIdx >= 0 && !activeTiers[books[selectedIdx].tier]) selectedIdx = -1;
      hoverIdx = -1;
      renderInspector();
      draw();
    }, { signal });
  });

  // 搜索框
  function updateSearch() {
    const term = searchInput.value.trim().replace(/^[《]|[》]$/g, '').toLowerCase();
    if (!term) {
      dropdown.hidden = true;
      dropdown.replaceChildren();
      return;
    }
    const matches: BookRecord[] = [];
    for (let i = 0; i < books.length; i++) {
      if (books[i].search.includes(term)) matches.push(books[i]);
    }
    matches.sort((a, z) => z.n - a.n);
    const top = matches.slice(0, 10);
    if (!top.length) {
      dropdown.hidden = false;
      const empty = document.createElement('button');
      empty.type = 'button';
      empty.disabled = true;
      empty.textContent = '没有找到至少 50 人评分的对应书目';
      dropdown.replaceChildren(empty);
      return;
    }
    dropdown.replaceChildren(...top.map(b => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const title = document.createElement('span');
      title.textContent = `《${b.title}》${b.author ? ' · ' + b.author : ''}`;
      const info = document.createElement('small');
      info.textContent = `${fmt(b.n)}人 · ${b.mean.toFixed(2)}★ · σ ${b.std.toFixed(2)}`;
      btn.append(title, info);
      btn.addEventListener('click', () => {
        dropdown.hidden = true;
        searchInput.value = b.title;
        selectBook(b.idx, true);
      }, { signal });
      return btn;
    }));
    dropdown.hidden = false;
  }

  searchInput.addEventListener('input', updateSearch, { signal });
  searchInput.addEventListener('focus', updateSearch, { signal });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dropdown.hidden = true;
      searchInput.blur();
    }
    e.stopPropagation();
  }, { signal });

  document.addEventListener('click', (e) => {
    if (!root.contains(e.target as Node) || (!searchInput.contains(e.target as Node) && !dropdown.contains(e.target as Node))) {
      dropdown.hidden = true;
    }
  }, { signal });

  clearBtn.addEventListener('click', () => selectBook(-1), { signal });
  resetBtn.addEventListener('click', () => {
    vx0 = domainX0;
    vx1 = domainX1;
    vy0 = domainY0;
    vy1 = domainY1;
    activeTiers[0] = activeTiers[1] = activeTiers[2] = true;
    tierButtons.forEach(b => b.setAttribute('aria-pressed', 'true'));
    searchInput.value = '';
    dropdown.hidden = true;
    selectedIdx = -1;
    hoverIdx = -1;
    listMode = 'std';
    renderInspector();
    draw();
  }, { signal });

  renderInspector();
  draw();

  const observer = new MutationObserver(draw);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
  observer.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  const section = root.closest('[data-slide-section]');
  if (section) observer.observe(section, { attributes: true, attributeFilter: ['hidden'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw, { signal });
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}

function active() {
  const events = new AbortController();
  document.querySelectorAll<HTMLElement>('[data-polarization-explorer]').forEach(root => bindExplorer(root, events.signal));
  return () => events.abort();
}

const script = document.currentScript;
const currentScript = script?.getAttribute('data-script-src') ?? script?.getAttribute('src');
if (ModuleLoader && currentScript) {
  ModuleLoader.install({ currentScript, active });
}
else {
  active();
}
