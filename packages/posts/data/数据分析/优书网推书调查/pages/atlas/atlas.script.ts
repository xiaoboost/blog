import { ModuleLoader } from '@blog/context/web';
import { accentColor, secondaryColor } from '../constants';
import atlasData from './atlas-data.json';
import facts from './facts.json';
import cases from './genre-cases.json';
import supplementaryTags from './supplementary-tags.json';
import { clusterColors, clusterShort, subPalette } from './palette';

type GroupFact = typeof facts.groups[number];
type SubFact = GroupFact['subs'][number];

const { N, W, H, terms } = atlasData;
const { groups, annual, demo, spotlights } = facts;

function decodeB64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// 解码一次紧凑二进制数据，所有地图页共享同一份内存。
const xs = new Float32Array(N);
const ys = new Float32Array(N);
const g0 = new Uint8Array(N);
const s0 = new Uint8Array(N);
const yq = new Uint8Array(N);
const cbin = new Uint8Array(N);
const peakYr = new Uint8Array(N);
const counts = new Uint16Array(N);
const scores10 = new Uint8Array(N);
const tags3 = decodeB64(atlasData.tagsB64);

const yrMaskBytes = decodeB64(atlasData.yrMaskB64);
const yrMask = new Uint16Array(yrMaskBytes.buffer, yrMaskBytes.byteOffset, N);

(() => {
  const bBytes = decodeB64(atlasData.booksB64);
  const bView = new DataView(bBytes.buffer, bBytes.byteOffset, bBytes.byteLength);
  for (let i = 0; i < N; i++) {
    const off = i * 10;
    const xq = bView.getUint16(off, true);
    const yqPos = bView.getUint16(off + 2, true);
    const g = bBytes[off + 4];
    g0[i] = g;
    s0[i] = bBytes[off + 5];
    const flags = bBytes[off + 6];
    yq[i] = flags & 7;
    cbin[i] = flags >> 3;
    peakYr[i] = bBytes[off + 8];
    if (g < 6) {
      xs[i] = (xq / 65535) * W;
      ys[i] = (yqPos / 65535) * H;
    }
    else {
      xs[i] = -999;
      ys[i] = -999;
    }
  }

  const mBytes = decodeB64(atlasData.metaB64);
  const mView = new DataView(mBytes.buffer, mBytes.byteOffset, mBytes.byteLength);
  for (let i = 0; i < N; i++) {
    counts[i] = mView.getUint16(i * 3, true);
    scores10[i] = mBytes[i * 3 + 2];
  }
})();

const [l1W, l1H, l1B64] = atlasData.l1Grid as [number, number, string];
const l1Grid = decodeB64(l1B64);
const [l2W, l2H, l2B64] = atlasData.l2Grid as [number, number, string];
const l2Grid = decodeB64(l2B64);
const titles = atlasData.titles.split('\n');
const authors = atlasData.authors.split('\n');
// 专项补标只用于单书详情，保留原先用于命名聚落、比较年代的标签样本。
const bookSupplements = new Map(
  supplementaryTags.filter((book) => titles[book.index] === book.title).map((book) => [book.index, book]),
);

const neighbors = new Map<number, [number, number][]>();
(() => {
  const nBytes = decodeB64(atlasData.neighborsB64);
  const nView = new DataView(nBytes.buffer, nBytes.byteOffset, nBytes.byteLength);
  let off = 0;
  while (off + 3 <= nBytes.length) {
    const bi = nView.getUint16(off, true);
    const k = nBytes[off + 2];
    off += 3;
    const list: [number, number][] = [];
    for (let j = 0; j < k && off + 4 <= nBytes.length; j++) {
      list.push([nView.getUint16(off, true), nView.getUint16(off + 2, true)]);
      off += 4;
    }
    neighbors.set(bi, list);
  }
})();

function indexSubgroups() {
  const index = new Map<number, { group: GroupFact; sub: SubFact }>();
  for (const group of groups) {
    for (const sub of group.subs) index.set(sub.fid, { group, sub });
  }
  return index;
}

function getBookTags(i: number): string[] {
  const out: string[] = [];
  for (let k = 0; k < 3; k++) {
    const tid = tags3[i * 3 + k];
    if (tid < terms.length) out.push(terms[tid]);
  }
  // 原图只存三个标签，补回本次对照的四个旧标签中被省略的部分。
  return out.concat(bookSupplements.get(i)?.related ?? []);
}

function getBookNeighbors(i: number): [number, number][] {
  const known = neighbors.get(i);
  if (known && known.length) return known;
  // 对于低频冷门书，回退到同子群内空间最近的 6 本书
  const x0 = xs[i];
  const y0 = ys[i];
  if (x0 < 0) return [];
  const g = g0[i];
  const best: [number, number][] = [];
  for (let j = 0; j < N; j++) {
    if (j === i || g0[j] !== g) continue;
    const d2 = (xs[j] - x0) ** 2 + (ys[j] - y0) ** 2;
    if (best.length < 6) {
      best.push([j, d2]);
      best.sort((a, b) => a[1] - b[1]);
    }
    else if (d2 < best[5][1]) {
      best[5] = [j, d2];
      best.sort((a, b) => a[1] - b[1]);
    }
  }
  const closest: [number, number][] = best.map(([j]) => [j, 0]);
  neighbors.set(i, closest);
  return closest;
}

function getThemeColors(el: HTMLElement) {
  const ink = getComputedStyle(el).color;
  const dark = Number(ink.match(/\d+/)?.[0] ?? 0) > 140;
  return {
    ink,
    dark,
    paper: dark ? 'rgba(27, 29, 34, 0.94)' : 'rgba(255, 255, 255, 0.95)',
    mutedInk: dark ? 'rgba(235, 238, 244, 0.52)' : 'rgba(42, 46, 54, 0.45)',
    pillBg: dark ? 'rgba(27, 29, 34, 0.88)' : 'rgba(255, 255, 255, 0.90)',
    pillBorder: dark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(30, 35, 42, 0.14)',
  };
}

// 预渲染 6 座岛 + 1 张单色星雾离屏缓存（缩放前 Hover 60fps 零卡顿）
interface LayerCache {
  dark: boolean;
  fog: HTMLCanvasElement;
  groups: HTMLCanvasElement[];
}
let layerCache: LayerCache | undefined;

function getLayerCache(dark: boolean): LayerCache {
  if (layerCache?.dark === dark) return layerCache;
  const cw = W * 2;
  const ch = H * 2;
  const make = () => {
    const cv = document.createElement('canvas');
    cv.width = cw;
    cv.height = ch;
    return cv;
  };
  const fog = make();
  const fctx = fog.getContext('2d')!;
  fctx.scale(2, 2);
  fctx.fillStyle = dark ? 'rgba(218, 224, 235, 0.48)' : 'rgba(54, 62, 74, 0.44)';

  const gCanvases = Array.from({ length: 6 }, make);
  const gCtxs = gCanvases.map((cv, g) => {
    const cx = cv.getContext('2d')!;
    cx.scale(2, 2);
    cx.fillStyle = clusterColors[g];
    return cx;
  });

  for (let i = 0; i < N; i++) {
    const g = g0[i];
    if (g >= 6) continue;
    const x = xs[i];
    const y = ys[i];
    const sz = 1.25 + (cbin[i] / 31) * 2.4;
    fctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
    const gc = gCtxs[g];
    gc.globalAlpha = 0.52 + (cbin[i] / 31) * 0.44;
    gc.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
  }
  layerCache = { dark, fog, groups: gCanvases };
  return layerCache;
}

function sampleL1(wx: number, wy: number): number {
  if (wx < 0 || wy < 0 || wx >= W || wy >= H) return -1;
  const gx = Math.min(l1W - 1, Math.max(0, Math.floor((wx / W) * l1W)));
  const gy = Math.min(l1H - 1, Math.max(0, Math.floor((wy / H) * l1H)));
  const v = l1Grid[gy * l1W + gx];
  return v < 6 ? v : -1;
}

function sampleL2(wx: number, wy: number): number {
  if (wx < 0 || wy < 0 || wx >= W || wy >= H) return -1;
  const gx = Math.min(l2W - 1, Math.max(0, Math.floor((wx / W) * l2W)));
  const gy = Math.min(l2H - 1, Math.max(0, Math.floor((wy / H) * l2H)));
  const v = l2Grid[gy * l2W + gx];
  return v < 255 ? v : -1;
}

// 地图文字标注：默认采用编辑部地图册的「白纸描边无框字」，仅焦点项给干净的直角纸签（无重胶囊框）
function drawPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  color: string,
  theme: ReturnType<typeof getThemeColors>,
  fontSize = 15,
  emphasis = false,
) {
  ctx.save();
  ctx.font = `${emphasis ? 700 : 600} ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (emphasis) {
    const tw = ctx.measureText(text).width;
    const padX = 9;
    const h = fontSize + 10;
    const w = tw + padX * 2;
    ctx.fillStyle = color;
    ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
    ctx.fillStyle = '#fff';
    ctx.fillText(text, cx, cy + 0.5);
  }
  else {
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = theme.paper;
    ctx.strokeText(text, cx, cy + 0.5);
    ctx.fillStyle = color;
    ctx.fillText(text, cx, cy + 0.5);
  }
  ctx.restore();
}

function clearHtml(el: HTMLElement) {
  el.replaceChildren();
}

function createEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// =========================================================================
// 三步并排原理图解（10 本代表书，纯静态三联画）
// =========================================================================
function setupPrimer(root: HTMLElement) {
  const canvases = Array.from(root.querySelectorAll<HTMLCanvasElement>('canvas[data-primer-step]'));
  const CW = 532;
  const CH = 360;

  // 示例书按三个圈子交错排列，第三步再移到各自的目标位置。
  const nodes = demo.nodes.map((node, pos) => {
    const angle = (pos / demo.nodes.length) * Math.PI * 2 - Math.PI / 2;
    const spreadX = CW * 0.5 + Math.cos(angle) * 190;
    const spreadY = CH * 0.5 - 4 + Math.sin(angle) * 120;
    return { ...node, spreadX, spreadY };
  });

  const normEdges = demo.edges
    .map(([a, b, co]) => {
      const na = nodes[a].count;
      const nb = nodes[b].count;
      const pull = Math.log1p(co) * Math.pow(400 / (Math.max(40, na) * Math.max(40, nb)), 0.29);
      const sameGroup = nodes[a].group === nodes[b].group;
      return { a, b, co, pull, sameGroup };
    })
    .filter((e) => e.sameGroup || e.co >= 150);

  function drawOne(cv: HTMLCanvasElement, step: number) {
    const ctx = cv.getContext('2d')!;
    const theme = getThemeColors(cv);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, CW, CH);

    const pos = (i: number) => (step === 2 ? [nodes[i].targetX, nodes[i].targetY] : [nodes[i].spreadX, nodes[i].spreadY]);

    // 1) 步骤 2 下画三个淡色聚落光晕与命名
    if (step === 2) {
      const halos: [number, number, number, number, string][] = [
        [86, 178, 76, 0, '女主向与言情'],
        [268, 172, 92, 4, '传统玄幻经典'],
        [444, 176, 80, 3, '历史与文娱'],
      ];
      for (const [hx, hy, hr, gid, label] of halos) {
        ctx.save();
        ctx.globalAlpha = theme.dark ? 0.14 : 0.085;
        ctx.fillStyle = clusterColors[gid];
        ctx.beginPath();
        ctx.arc(hx, hy, hr, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.85;
        ctx.font = '600 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(label, hx, hy + hr + 12);
        ctx.restore();
      }
    }

    // 2) 画边（步骤 1 和 2 显示共评连线）
    if (step >= 1) {
      for (const e of normEdges) {
        const [ax, ay] = pos(e.a);
        const [bx, by] = pos(e.b);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.strokeStyle = e.sameGroup ? clusterColors[nodes[e.a].group] : theme.mutedInk;
        ctx.globalAlpha = e.sameGroup ? (step === 1 ? 0.5 : 0.48) : 0.14;
        ctx.lineWidth = Math.min(2.8, 0.7 + e.pull * 1.15);
        ctx.stroke();
      }
    }

    // 3) 画节点与书名
    ctx.globalAlpha = 1;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const [x, y] = pos(i);
      const r = 6.5 + Math.min(5.5, Math.sqrt(n.count) * 0.09);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = step === 0 ? theme.mutedInk : clusterColors[n.group];
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = theme.paper;
      ctx.stroke();

      ctx.font = '600 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = theme.paper;
      ctx.strokeText(`《${n.title}》`, x, y + r + 4);
      ctx.fillStyle = theme.ink;
      ctx.fillText(`《${n.title}》`, x, y + r + 4);
    }
  }

  function draw() {
    for (const cv of canvases) {
      drawOne(cv, Number(cv.dataset.primerStep));
    }
  }

  draw();
  return draw;
}

// =========================================================================
// 全站六个聚落（纯静态展示）
// =========================================================================
function setupFog(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const CW = canvas.width / 2;
  const CH = canvas.height / 2;
  const scale = Math.min(CW / W, CH / H);
  const ox = (CW - W * scale) * 0.5;
  const oy = (CH - H * scale) * 0.5;

  function draw() {
    const theme = getThemeColors(canvas);
    const cache = getLayerCache(theme.dark);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, CW, CH);

    ctx.globalAlpha = 0.92;
    for (let g = 0; g < 6; g++) {
      ctx.drawImage(cache.groups[g], ox, oy, W * scale, H * scale);
    }
    ctx.globalAlpha = 1;

    for (const g of groups) {
      const px = ox + g.cx * scale;
      const py = oy + g.cy * scale;
      const dy = [0, 0, -15, 0, 0, 16][g.id];
      drawPill(ctx, g.name, px, py + dy, clusterColors[g.id], theme, 21, false);
    }
  }

  draw();
  return draw;
}

// =========================================================================
// 把员丘放回地图（仅保留右上角星级筛选，画布无 hover 干扰）
// =========================================================================
function setupYuanqiu(root: HTMLElement, signal: AbortSignal) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const modeBtns = root.querySelectorAll<HTMLButtonElement>('[data-yqmode]');
  const CW = 1040;
  const CH = 556;
  const scale = Math.min(CW / W, CH / H);
  const ox = (CW - W * scale) * 0.5;
  const oy = (CH - H * scale) * 0.5;

  const yqBooks: number[] = [];
  for (let i = 0; i < N; i++) {
    if (yq[i] > 0 && g0[i] < 6) yqBooks.push(i);
  }
  const detours = ['为动画制作献上美好祝福', '宠物小精灵之贫民']
    .map((title) => yqBooks.find((i) => titles[i] === title));

  let mode: 'all' | 'ge3' | 'four' = 'all';

  function draw() {
    const theme = getThemeColors(canvas);
    const cache = getLayerCache(theme.dark);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, CW, CH);

    // 柔和底图
    for (let g = 0; g < 6; g++) {
      ctx.globalAlpha = theme.dark ? 0.16 : 0.13;
      ctx.drawImage(cache.groups[g], ox, oy, W * scale, H * scale);
    }
    ctx.globalAlpha = 1;

    // 淡色群岛名定位（避开例书区域）
    for (const g of groups) {
      if (g.id === 4) continue;
      ctx.save();
      ctx.font = '600 13px sans-serif';
      ctx.fillStyle = theme.mutedInk;
      ctx.textAlign = 'center';
      ctx.fillText(g.name, ox + g.cx * scale, oy + g.cy * scale + 18);
      ctx.restore();
    }

    // 先画低分点再画高分点，确保四星点不被盖住
    const ordered = yqBooks.filter((i) => (mode === 'all' ? true : mode === 'ge3' ? yq[i] >= 3 : yq[i] === 4))
      .sort((a, b) => yq[a] - yq[b]);

    for (const i of ordered) {
      const sc = yq[i];
      const x = ox + xs[i] * scale;
      const y = oy + ys[i] * scale;
      const r = sc === 4 ? (mode === 'four' ? 6.5 : 5.2) : sc === 3 ? (mode === 'ge3' ? 4.4 : 3.4) : 2.3;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = sc >= 3 ? secondaryColor : accentColor;
      ctx.globalAlpha = sc === 4 ? 1 : sc === 3 ? 0.9 : 0.58;
      ctx.fill();
      if (sc >= 3) {
        ctx.lineWidth = sc === 4 ? 1.8 : 1;
        ctx.strokeStyle = theme.paper;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // 接住上一页两条一星书评，标签放在两大片书之间的空白处。
    if (mode === 'all') {
      for (const i of detours) {
        if (i === undefined) continue;
        const x = ox + xs[i] * scale;
        const y = oy + ys[i] * scale;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = accentColor;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 60, y);
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        drawPill(ctx, `《${titles[i]}》 ${yq[i]}★`, x + 153, y, accentColor, theme, 17, true);
      }
    }

    // 标注代表书
    const featured = [spotlights['最佳影星'], spotlights['我当阴阳先生的那几年'], spotlights['唐砖']]
      .filter((i) => mode !== 'four' || yq[i] === 4);

    const placed: [number, number][] = [];
    for (const i of featured) {
      const x = ox + xs[i] * scale;
      const y = oy + ys[i] * scale;
      let ly = y - 16;
      if (placed.some(([px, py]) => Math.abs(px - x) < 120 && Math.abs(py - ly) < 24)) {
        ly = y + 20;
      }
      placed.push([x, ly]);
      drawPill(ctx, `《${titles[i]}》 ${yq[i]}★`, x, ly, secondaryColor, theme, 13, false);
    }
  }

  modeBtns.forEach((btn) => btn.addEventListener('click', () => {
    mode = btn.dataset.yqmode as typeof mode;
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.yqmode === mode)));
    draw();
  }, { signal }));

  draw();
  return draw;
}

// =========================================================================
// 14 年时间轴（2011–2024）
// =========================================================================
function setupTimeline(root: HTMLElement, signal: AbortSignal) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const slider = root.querySelector<HTMLInputElement>('input[type=range]')!;
  const ticks = root.querySelectorAll<HTMLButtonElement>('[data-tick]');
  const caption = root.querySelector<HTMLElement>('[data-year-caption]')!;
  const bars = Array.from(root.querySelectorAll<HTMLElement>('[data-year-bar]'));

  const CW = canvas.width / 2;
  const CH = canvas.height / 2;
  const scale = Math.min(CW / W, CH / H);
  const ox = (CW - W * scale) * 0.5;
  const oy = (CH - H * scale) * 0.5;

  let yearIdx = 0;

  function draw() {
    const theme = getThemeColors(canvas);
    const cache = getLayerCache(theme.dark);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, CW, CH);

    // 淡底图保持坐标感
    ctx.globalAlpha = theme.dark ? 0.12 : 0.09;
    ctx.drawImage(cache.fog, ox, oy, W * scale, H * scale);

    const bit = 1 << yearIdx;
    for (let i = 0; i < N; i++) {
      const g = g0[i];
      if (g >= 6 || !(yrMask[i] & bit)) continue;
      const isPeak = Math.abs(peakYr[i] - yearIdx) <= 1;
      const x = ox + xs[i] * scale;
      const y = oy + ys[i] * scale;
      const sz = isPeak ? 2.5 + (cbin[i] / 31) * 2.2 : 1.5;
      ctx.globalAlpha = isPeak ? 0.88 : 0.38;
      ctx.fillStyle = clusterColors[g];
      ctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
    }
    ctx.globalAlpha = 1;

    // 当年占比 >= 10% 的聚落浮出名字
    const cls = annual.clusters[yearIdx];
    const tot = Math.max(1, cls.reduce((a, b) => a + b, 0));
    for (const g of groups) {
      const share = cls[g.id] / tot;
      if (share >= 0.10) {
        drawPill(ctx, `${clusterShort[g.id]} ${(share * 100).toFixed(0)}%`, ox + g.cx * scale, oy + g.cy * scale, clusterColors[g.id], theme, 13, false);
      }
    }
  }

  function setYear(idx: number) {
    yearIdx = Math.max(0, Math.min(13, idx));
    slider.value = String(2011 + yearIdx);
    ticks.forEach((b, i) => b.setAttribute('aria-pressed', String(i === yearIdx)));
    const cls = annual.clusters[yearIdx];
    const tot = Math.max(1, cls.reduce((a, b) => a + b, 0));
    caption.textContent = `${annual.years[yearIdx]} 年 · ${tot.toLocaleString('zh-CN')} 条书评`;
    bars.forEach((row, gid) => {
      const share = (cls[gid] / tot) * 100;
      const em = row.querySelector('em')!;
      const b = row.querySelector('b')!;
      em.style.width = `${share}%`;
      b.textContent = `${share.toFixed(1)}%`;
    });
    draw();
  }

  slider.addEventListener('input', () => setYear(Number(slider.value) - 2011), { signal });
  ticks.forEach((t, i) => t.addEventListener('click', () => setYear(i), { signal }));

  setYear(0);
  return draw;
}

// =========================================================================
// 这三页共用全站坐标。移动镜头只改变投影，不重新排列书目。
function casePlot(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const width = canvas.width / 2;
  const height = canvas.height / 2;

  function frame(cx: number, cy: number, scale: number, opacity: number, centerX = width / 2) {
    const theme = getThemeColors(canvas);
    const x = (wx: number) => centerX + (wx - cx) * scale;
    const y = (wy: number) => height / 2 + (wy - cy) * scale;
    const point = (i: number) => [x(xs[i]), y(ys[i])] as const;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const cache = getLayerCache(theme.dark);
    ctx.globalAlpha = opacity;
    for (const layer of cache.groups) ctx.drawImage(layer, x(0), y(0), W * scale, H * scale);
    ctx.globalAlpha = 1;

    function mark(i: number, color: string, radius: number) {
      const [px, py] = point(i);
      ctx.fillStyle = color;
      ctx.strokeStyle = theme.paper;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    function highlight(fid: number, color: string, radius: number, opacity = 0.76) {
      ctx.fillStyle = color;
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        if (s0[i] !== fid) continue;
        const [px, py] = point(i);
        ctx.moveTo(px + radius, py);
        ctx.arc(px, py, radius, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    function callout(i: number, lx: number, ly: number, color: string) {
      const [px, py] = point(i);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(lx, ly);
      ctx.strokeStyle = theme.paper;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
      mark(i, color, 8);
      drawPill(ctx, `《${titles[i]}》`, lx, ly, theme.ink, theme, 25);
    }
    return { theme, x, y, point, mark, highlight, callout };
  }

  return { canvas, ctx, width, height, frame };
}

function setupAuthors(root: HTMLElement) {
  const { canvas, ctx, width, frame } = casePlot(root);
  const paths = cases.paths;
  canvas.setAttribute('aria-label', paths.map(({ author, works }) =>
    author + '的作品依次为' + works.map((i) => `《${titles[i]}》`).join('、')).join('。'));

  function draw() {
    const { point, theme, mark } = frame(265, 326, 1, 0.38);
    // 两条线在《元尊》附近交叉。保留书的坐标，只把书名分别引到左右两侧。
    const routes = paths.map(({ author, works }, index) => {
      const left = index === 0;
      const lx = left ? 158 : width - 158;
      const ink = left ? accentColor : theme.ink;
      const dash = left ? [] : [11, 7];
      const positions = left ? [82, 143, 204, 265, 334, 399, 464, 536] : [82, 143, 204, 265, 464];
      const route = new Path2D();
      route.moveTo(...point(works[0]));
      for (const i of works.slice(1)) route.lineTo(...point(i));
      return { author, works, lx, ink, dash, positions, route };
    });

    ctx.save();
    ctx.lineJoin = 'round';
    for (const { works, lx, positions } of routes) {
      works.forEach((i, k) => {
        ctx.strokeStyle = clusterColors[g0[i]];
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(...point(i));
        ctx.lineTo(lx, positions[k]);
        ctx.stroke();
      });
    }
    for (const { author, lx, ink, dash, route } of routes) {
      ctx.strokeStyle = theme.paper;
      ctx.lineWidth = 9;
      ctx.stroke(route);
      ctx.setLineDash(dash);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.stroke(route);
      ctx.beginPath();
      ctx.moveTo(lx - 42, 48);
      ctx.lineTo(lx + 42, 48);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPill(ctx, author, lx, 22, theme.ink, theme, 29);
    }
    for (const { works, lx, positions } of routes) {
      works.forEach((i, k) => {
        const color = clusterColors[g0[i]];
        mark(i, color, 7);
        drawPill(ctx, `${k + 1} 《${titles[i]}》`, lx, positions[k], color, theme, 24, true);
      });
    }
    ctx.restore();
  }
  draw();
  return draw;
}

function setupOtakuIsland(root: HTMLElement) {
  const { canvas, ctx, height, frame } = casePlot(root);
  const { island } = cases;
  const [summoner, tang, passerby, school] = island.notes;
  canvas.setAttribute('aria-label', '宅系文的飞地位于男频和女频之间。图中标出了'
    + island.notes.map((i) => `《${titles[i]}》`).join('、'));

  function draw() {
    // 两个圆展示同一片区域，直接用原坐标重绘局部，保留书与书之间的相对位置。
    const scale = 0.59;
    const overview = frame(W / 2, H / 2, scale, 0.92, 295);
    const { theme } = overview;
    const purple = theme.dark ? '#b2a2dc' : clusterColors[2];
    const cx = 460;
    const cy = 146;
    const x = overview.x(cx);
    const y = overview.y(cy);
    const radius = 41;
    const detailX = 850;
    const detailY = height / 2;
    const detailRadius = 212;
    overview.highlight(island.fid, purple, 1.8);

    ctx.save();
    ctx.strokeStyle = purple;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    // 用两条外公切线连接全图和放大图。
    const dx = detailX - x;
    const dy = detailY - y;
    const angle = Math.atan2(dy, dx);
    const offset = Math.acos((radius - detailRadius) / Math.hypot(dx, dy));
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    for (const a of [angle - offset, angle + offset]) {
      ctx.moveTo(x + radius * Math.cos(a), y + radius * Math.sin(a));
      ctx.lineTo(detailX + detailRadius * Math.cos(a), detailY + detailRadius * Math.sin(a));
    }
    ctx.stroke();
    ctx.restore();

    drawPill(ctx, '宅系文的飞地', x, y - radius - 26, purple, theme, 25);
    for (const g of [groups[2], groups[0]]) {
      drawPill(ctx, g.name, overview.x(g.cx), overview.y(g.cy), theme.ink, theme, 23);
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(detailX, detailY, detailRadius, 0, Math.PI * 2);
    ctx.clip();
    const detail = frame(cx, cy, scale * detailRadius / radius, 0.065, detailX);
    detail.highlight(island.fid, purple, 3.7, theme.dark ? 0.9 : 0.7);
    ctx.restore();
    ctx.strokeStyle = purple;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(detailX, detailY, detailRadius, 0, Math.PI * 2);
    ctx.stroke();

    detail.callout(summoner, 680, 46, purple);
    detail.callout(tang, 1013, 46, purple);
    detail.callout(passerby, 680, 514, purple);
    detail.callout(school, 1013, 514, purple);
  }
  draw();
  return draw;
}

function setupBridge(root: HTMLElement) {
  const { canvas, ctx, width, frame } = casePlot(root);
  const { lines, island, gl } = cases;
  const purple = clusterColors[2];
  const pink = clusterColors[0];
  canvas.setAttribute('aria-label', lines.map(([a, b, count]) =>
    `《${titles[a]}》和《${titles[b]}》有 ${count} 人都评过`).join('。'));

  function draw() {
    const { point, theme, mark, highlight } = frame(529, 156, 3.12, 0.045);
    ctx.save();
    const fog = theme.dark ? 0.55 : 0.38;
    highlight(island.fid, purple, 3.25, fog);
    highlight(gl.fid, pink, 4.8, fog);
    const left = 142;
    const right = width - 128;
    drawPill(ctx, '变身与百合', left, 26, purple, theme, 26, true);
    const mid = width / 2 + 20;
    drawPill(ctx, '两本都评过', mid, 26, theme.ink, theme, 25);
    drawPill(ctx, '女主向百合', right, 26, pink, theme, 26, true);

    // 端点沿用地图坐标，把各组书名和人数分别引到上、中、下三行。
    const rows = [110, 245, 397];
    lines.forEach(([a, b, count], i) => {
      const [ax, ay] = point(a);
      const [bx, by] = point(b);
      const y = rows[i];
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo((ax + mid) / 2, y, mid, y);
      ctx.quadraticCurveTo((mid + bx) / 2, y, bx, by);
      ctx.stroke();
      for (const [book, lx, color] of [[a, left, purple], [b, right, pink]] as const) {
        const [px, py] = point(book);
        const label = `《${titles[book]}》`;
        ctx.font = '600 26px sans-serif';
        const edge = lx + (px > lx ? 1 : -1) * ctx.measureText(label).width / 2;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(edge, y);
        ctx.lineTo(px, py);
        ctx.stroke();
        mark(book, color, 8);
        drawPill(ctx, label, lx, y, theme.ink, theme, 26);
      }
      drawPill(ctx, `${count} 人`, mid, y, accentColor, theme, 29, true);
    });
    ctx.restore();
  }
  draw();
  return draw;
}

// 员丘最常去的华娱圈
function setupZoomIsland(root: HTMLElement) {
  const targetGroup = 3;
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const CW = canvas.width / 2;
  const CH = canvas.height / 2;

  const grp = groups[targetGroup];
  const subColorMap = new Map<number, string>();
  grp.subs.forEach((s, i) => subColorMap.set(s.fid, subPalette[i % subPalette.length]));

  // 计算目标群岛视口：兼顾主体 1.5%–98.5% 紧凑范围与所有子群中心（确保飞地小岛也不被裁切）
  const gxs: number[] = [];
  const gys: number[] = [];
  const members: number[] = [];
  for (let i = 0; i < N; i++) {
    if (g0[i] === targetGroup) {
      gxs.push(xs[i]);
      gys.push(ys[i]);
      members.push(i);
    }
  }
  gxs.sort((a, b) => a - b);
  gys.sort((a, b) => a - b);
  let xMin = gxs[Math.floor(gxs.length * 0.015)] - 16;
  let xMax = gxs[Math.floor(gxs.length * 0.985)] + 16;
  let yMin = gys[Math.floor(gys.length * 0.015)] - 16;
  let yMax = gys[Math.floor(gys.length * 0.985)] + 16;
  for (const s of grp.subs) {
    xMin = Math.min(xMin, s.cx - 24);
    xMax = Math.max(xMax, s.cx + 24);
    yMin = Math.min(yMin, s.cy - 22);
    yMax = Math.max(yMax, s.cy + 22);
  }
  const scale = Math.min((CW - 56) / (xMax - xMin), (CH - 52) / (yMax - yMin));
  const ox = (CW - (xMax - xMin) * scale) * 0.5 - xMin * scale;
  const oy = (CH - (yMax - yMin) * scale) * 0.5 - yMin * scale;

  function draw() {
    const theme = getThemeColors(canvas);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, CW, CH);

    // 淡画周边其他群岛的点作为空间参照
    ctx.fillStyle = theme.mutedInk;
    ctx.globalAlpha = 0.13;
    for (let i = 0; i < N; i++) {
      if (g0[i] === targetGroup || g0[i] >= 6) continue;
      const px = xs[i] * scale + ox;
      const py = ys[i] * scale + oy;
      if (px < 0 || py < 0 || px > CW || py > CH) continue;
      ctx.fillRect(px - 1, py - 1, 2, 2);
    }

    // 主群岛所有书
    for (const i of members) {
      const px = xs[i] * scale + ox;
      const py = ys[i] * scale + oy;
      if (px < -10 || py < -10 || px > CW + 10 || py > CH + 10) continue;
      const fid = s0[i];

      if (yq[i] === 0) {
        ctx.fillStyle = subColorMap.get(fid) ?? clusterColors[targetGroup];
        ctx.globalAlpha = 0.24;
        ctx.fillRect(px - 1.3, py - 1.3, 2.6, 2.6);
      }
    }

    // 叠加员丘 1–2★ 与 ≥3★ 实心点
    const yqMembers = members.filter((i) => yq[i] > 0).sort((a, b) => yq[a] - yq[b]);
    for (const i of yqMembers) {
      const px = xs[i] * scale + ox;
      const py = ys[i] * scale + oy;
      if (px < -10 || py < -10 || px > CW + 10 || py > CH + 10) continue;
      const sc = yq[i];
      const r = sc === 4 ? 6.2 : sc === 3 ? 4.4 : 3.2;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = sc >= 3 ? secondaryColor : accentColor;
      ctx.globalAlpha = sc >= 3 ? 1 : 0.8;
      ctx.fill();
      if (sc >= 3) {
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = theme.paper;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // 子群名称标签（带碰撞避让与引线）
    const placedPills: [number, number, number][] = [];
    function placeLabel(ax: number, ay: number, text: string, color: string, fs: number, emphasis: boolean, side: number) {
      ctx.font = `${emphasis ? 700 : 600} ${fs}px sans-serif`;
      const bw = ctx.measureText(text).width + 24;
      const bh = fs + 14;
      const gap = side * (110 + bw / 2);
      const offsets: [number, number][] = [
        [gap, 0], [gap, -40], [gap, 40], [gap, -80], [gap, 80], [-gap, 0], [-gap, 40], [-gap, -40],
      ];
      let lx = ax;
      let ly = ay;
      for (const [dx, dy] of offsets) {
        const cx = Math.max(bw * 0.5 + 12, Math.min(CW - bw * 0.5 - 12, ax + dx));
        const cy = Math.max(bh * 0.5 + 10, Math.min(CH - bh * 0.5 - 10, ay + dy));
        const clash = placedPills.some(([px, py, pw]) =>
          Math.abs(cx - px) < (bw + pw) * 0.5 + 6 && Math.abs(cy - py) < bh + 4);
        if (!clash) {
          lx = cx;
          ly = cy;
          break;
        }
      }
      placedPills.push([lx, ly, bw]);
      if (Math.hypot(lx - ax, ly - ay) > 22) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(lx, ly);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
      drawPill(ctx, text, lx, ly, color, theme, fs, emphasis);
    }

    // 例书与图例共用同一套评分颜色。
    const marks: [keyof typeof spotlights, number][] = [
      ['最佳影星', -1],
      ['汉乡', 1],
      ['这个明星来自地球', -1],
      ['芝加哥1990', 1],
    ];
    for (const [key, side] of marks) {
      const bi = spotlights[key];
      const rating = yq[bi];
      const color = rating === 0 ? '#757b83' : rating >= 3 ? secondaryColor : accentColor;
      const label = `《${key}》 ${rating ? rating + '★' : '未评'}`;
      const px = xs[bi] * scale + ox;
      const py = ys[bi] * scale + oy;
      ctx.beginPath();
      ctx.arc(px, py, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = theme.paper;
      ctx.stroke();
      placeLabel(px, py, label, color, 19, true, side);
    }

    for (let idx = 0; idx < grp.subs.length; idx++) {
      const s = grp.subs[idx];
      const px = s.cx * scale + ox;
      const py = s.cy * scale + oy;
      if (px < 20 || py < 16 || px > CW - 20 || py > CH - 16) continue;
      const side = idx % 2 === 0 ? 1 : -1;
      const fs = 18;
      placeLabel(px, py, s.name.split('（')[0], subColorMap.get(s.fid) ?? clusterColors[targetGroup], fs, false, side);
    }
  }

  draw();
  return draw;
}

// =========================================================================
// 附录：全站共评阅读地图，单击锁定，悬停仅预览。
// =========================================================================
function setupFullAtlas(root: HTMLElement, signal: AbortSignal) {
  const subByFid = indexSubgroups();
  const weightText = (value: number) => `${value} 人同评`;
  const edgeColor = (j: number) => clusterColors[g0[j]];

  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const edgeWrap = root.querySelector<HTMLElement>('[data-edges]')!;
  const searchInput = root.querySelector<HTMLInputElement>('[data-search]')!;
  const searchDrop = root.querySelector<HTMLElement>('[data-search-results]')!;
  const clearBtn = root.querySelector<HTMLButtonElement>('[data-action="clear"]')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-action="reset"]')!;
  const inspector = root.querySelector<HTMLElement>('[data-inspector]')!;
  const hint = root.querySelector<HTMLElement>('[data-map-hint]')!;
  const defaultHint = hint.textContent;

  const CW = 1920;
  const CH = 1080;
  // 留出右侧停靠边栏（450px）和顶部栏（76px）让全景居中
  const baseScale = Math.min((CW - 500) / W, (CH - 150) / H);
  const homeCenterX = W * 0.5 + 215 / baseScale;
  const homeCenterY = H * 0.5 - 22 / baseScale;

  let camX = homeCenterX;
  let camY = homeCenterY;
  let camZ = 1;
  let targetX = homeCenterX;
  let targetY = homeCenterY;
  let targetZ = 1;

  type Selection =
    | { type: 'none' }
    | { type: 'group'; gid: number }
    | { type: 'sub'; fid: number }
    | { type: 'book'; bi: number };

  // 单一选中态驱动右侧栏；所有悬停态只影响画布高亮，绝不篡改右侧已锁定内容
  let selection: Selection = { type: 'none' };
  let hoverGroup = -1;
  let hoverSub = -1;
  let sidebarHoverSub = -1;
  let hoverBook = -1;
  let pendingZone = -1;
  let dwellTimer = 0;

  const groupLabels: { gid: number; x: number; y: number; halfWidth: number }[] = [];
  let subLabelBoxes: { fid: number; x0: number; y0: number; x1: number; y1: number; cx: number; cy: number }[] = [];
  let bookLabelBoxes: { bi: number; x0: number; y0: number; x1: number; y1: number }[] = [];

  let dragging = false;
  let moved = false;
  let downX = 0;
  let downY = 0;
  let startCamX = 0;
  let startCamY = 0;
  let raf = 0;

  const worldToScreen = (wx: number, wy: number) => [
    (wx - camX) * baseScale * camZ + CW * 0.5,
    (wy - camY) * baseScale * camZ + CH * 0.5,
  ] as const;

  const screenToWorld = (sx: number, sy: number) => [
    (sx - CW * 0.5) / (baseScale * camZ) + camX,
    (sy - CH * 0.5) / (baseScale * camZ) + camY,
  ] as const;

  function zoomLevel(): 1 | 2 | 3 {
    if (camZ >= 3.8) return 3;
    if (camZ >= 1.75) return 2;
    return 1;
  }

  // 有坐标的单书在任意缩放级别都保留焦点。没有坐标时仍可正常浏览地图。
  function focusedBook() {
    return selection.type === 'book' && g0[selection.bi] < 6 ? selection.bi : -1;
  }

  function selectedGroupId(): number {
    if (selection.type === 'group') return selection.gid;
    if (selection.type === 'sub') return subByFid.get(selection.fid)?.group.id ?? -1;
    if (selection.type === 'book') return g0[selection.bi] < 6 ? g0[selection.bi] : -1;
    return -1;
  }

  function displaySubId(): number {
    if (selection.type === 'sub') {
      return sidebarHoverSub >= 0 ? sidebarHoverSub : selection.fid;
    }
    return sidebarHoverSub >= 0 ? sidebarHoverSub : hoverSub;
  }

  function flyTo(wx: number, wy: number, z: number) {
    targetX = wx;
    targetY = wy;
    targetZ = Math.max(0.85, Math.min(12, z));
    kick();
  }

  function syncActionButtons() {
    clearBtn.disabled = selection.type === 'none';
    hint.textContent = focusedBook() >= 0
      ? '滚轮缩放查看连线 · 点击关联书继续探索 · Esc 取消选择'
      : defaultHint;
  }

  function selectBook(bi: number, moveCamera = true) {
    selection = { type: 'book', bi };
    window.clearTimeout(dwellTimer);
    pendingZone = hoverGroup = hoverSub = sidebarHoverSub = hoverBook = -1;
    if (xs[bi] < 0) {
      flyTo(homeCenterX, homeCenterY, 1);
    }
    else if (moveCamera) {
      const zoom = Math.max(4.6, targetZ);
      flyTo(xs[bi] + 215 / (zoom * baseScale), ys[bi], zoom);
    }
    syncActionButtons();
    renderInspector();
    kick();
  }

  function selectIsland(gid: number) {
    selection = { type: 'group', gid };
    hoverSub = -1;
    sidebarHoverSub = -1;
    hoverBook = -1;
    flyTo(groups[gid].cx + 95 / 2.4, groups[gid].cy, 2.45);
    syncActionButtons();
    renderInspector();
  }

  function selectSubcluster(fid: number, moveCamera = false) {
    const info = subByFid.get(fid);
    if (!info) return;
    selection = { type: 'sub', fid };
    sidebarHoverSub = -1;
    hoverBook = -1;
    if (moveCamera) {
      const z = Math.max(2.55, Math.min(3.5, targetZ));
      flyTo(info.sub.cx + 80 / z, info.sub.cy, z);
    }
    syncActionButtons();
    renderInspector();
    draw();
  }

  // 取消选择：清空右侧锁定与画布高亮，保留当前镜头缩放与位置
  function clearSelection() {
    selection = { type: 'none' };
    hoverGroup = -1;
    hoverSub = -1;
    sidebarHoverSub = -1;
    hoverBook = -1;
    syncActionButtons();
    renderInspector();
    draw();
  }

  // 复位：清空选择并回到默认全景视角
  function resetAll() {
    selection = { type: 'none' };
    hoverGroup = -1;
    hoverSub = -1;
    sidebarHoverSub = -1;
    hoverBook = -1;
    flyTo(homeCenterX, homeCenterY, 1);
    syncActionButtons();
    renderInspector();
  }

  function makeHeader(titleText: string, groupId?: number, subLine?: { color: string; text: string }) {
    const header = createEl('header');
    const h3 = createEl('h3');
    if (groupId !== undefined && groupId >= 0 && groupId < 6) {
      const dot = createEl('i');
      dot.style.background = clusterColors[groupId];
      h3.append(dot);
    }
    h3.append(document.createTextNode(titleText));
    header.append(h3);
    if (subLine) {
      const line = createEl('div', 'subLine');
      const dot = createEl('i');
      dot.style.background = subLine.color;
      line.append(dot, document.createTextNode(subLine.text));
      header.append(line);
    }
    return header;
  }

  function appendSubList(group: GroupFact, activeFid: number, compact = false) {
    inspector.append(createEl('div', 'sectionTitle', `${group.name} · 子群（${group.subs.length}）`));
    const list = createEl('div', compact ? 'list listCompact' : 'list');
    for (const s of group.subs) {
      const btn = createEl('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(s.fid === activeFid));
      btn.append(
        createEl('span', undefined, s.name.split('（')[0]),
        createEl('small', undefined, `${s.n.toLocaleString('zh-CN')} 本`),
      );
      btn.addEventListener('pointerenter', () => {
        if (sidebarHoverSub !== s.fid) {
          sidebarHoverSub = s.fid;
          draw();
        }
      });
      btn.addEventListener('pointerleave', () => {
        if (sidebarHoverSub === s.fid) {
          sidebarHoverSub = -1;
          draw();
        }
      });
      btn.addEventListener('click', () => {
        selectSubcluster(s.fid, true);
      });
      list.append(btn);
    }
    inspector.append(list);
  }

  function renderInspector() {
    clearHtml(inspector);
    inspector.scrollTop = 0;

    // 1) 单书锁定视图
    if (selection.type === 'book') {
      const i = selection.bi;
      const gid = g0[i];
      const subInfo = subByFid.get(s0[i]);
      const subText = gid < 6
        ? (subInfo ? `${groups[gid].name} · ${subInfo.sub.name.split('（')[0]}` : groups[gid].name)
        : '未进入这张图的六大聚落';
      const header = makeHeader(
        `《${titles[i]}》`,
        undefined,
        { color: clusterColors[gid] ?? secondaryColor, text: subText },
      );

      const stats = createEl('div', 'stats');
      const addStat = (label: string, val: string) => {
        const sp = createEl('span');
        sp.append(document.createTextNode(`${label} `), createEl('b', undefined, val));
        stats.append(sp);
      };
      addStat('作者', authors[i] || '未知');
      addStat('书评', `${counts[i].toLocaleString('zh-CN')} 条`);
      if (scores10[i] > 0) addStat('均星', `${(scores10[i] / 10).toFixed(1)}★`);
      if (yq[i] > 0) addStat('员丘', `${yq[i]}★`);

      inspector.append(header, stats);

      const btags = getBookTags(i);
      const extra = bookSupplements.get(i)?.tags ?? [];
      if (btags.length || extra.length) {
        inspector.append(createEl('div', 'sectionTitle', '标签'));
        const chips = createEl('div', 'chips');
        btags.forEach((t) => chips.append(createEl('span', 'chip', t)));
        for (const tag of extra) {
          if (btags.includes(tag)) continue;
          const chip = createEl('span', 'chipPos', tag);
          chip.title = '根据书评补充的题材标签';
          chips.append(chip);
        }
        inspector.append(chips);
      }

      const nbrs = getBookNeighbors(i);
      if (gid >= 6) {
        inspector.append(createEl('p', 'method', '这本书没有连入六大聚落的主图坐标。'));
      }
      if (nbrs.length) {
        const heading = nbrs[0][1] > 0 ? '共同评论人数' : '位置相近的书';
        inspector.append(createEl('div', 'sectionTitle', heading));
        const list = createEl('div', 'list listCompact');
        for (const [j, co] of nbrs) {
          const btn = createEl('button');
          btn.type = 'button';
          const value = createEl('small', undefined, co ? weightText(co) : clusterShort[g0[j]] ?? '');
          btn.append(createEl('span', undefined, `《${titles[j]}》`), value);
          btn.addEventListener('click', () => selectBook(j, true));
          list.append(btn);
        }
        inspector.append(list);
      }
      return;
    }

    // 2) 子群锁定视图（紧凑排版，确保 8 个同级子群也不产生滚动条）
    if (selection.type === 'sub') {
      const info = subByFid.get(selection.fid);
      if (info) {
        const { group, sub } = info;
        inspector.append(makeHeader(sub.name.split('（')[0], group.id));
        const stats = createEl('div', 'stats');
        stats.innerHTML = `<span>收录 <b>${sub.n.toLocaleString('zh-CN')}</b> 本</span><span>中位年份 <b>${sub.medYear}</b></span>`;
        inspector.append(stats);

        inspector.append(createEl('div', 'sectionTitle', `${group.name} · 常见标签`));
        const baseChips = createEl('div', 'chips');
        group.baseline.slice(0, 3).forEach((b) => baseChips.append(createEl('span', 'chip', `${b.tag} ${Math.round(b.pct)}%`)));
        inspector.append(baseChips);

        inspector.append(createEl('div', 'sectionTitle', '本子群更集中'));
        const diffChips = createEl('div', 'chips');
        sub.pos.slice(0, 4).forEach((t) => diffChips.append(createEl('span', 'chip chipPos', `${t.tag} ${Math.round(t.pct)}%`)));
        inspector.append(diffChips);

        if (sub.neg.length) {
          const rare = createEl('div', 'rareLine');
          rare.append(createEl('b', undefined, '较少见'));
          sub.neg.slice(0, 2).forEach((t) => rare.append(createEl('span', undefined, `${t.tag} ${Math.round(t.pct)}%`)));
          inspector.append(rare);
        }

        inspector.append(createEl('div', 'sectionTitle', '代表书目'));
        const list = createEl('div', 'list listCompact');
        sub.topIdxs.forEach((bi) => {
          const btn = createEl('button');
          btn.type = 'button';
          btn.append(createEl('span', undefined, `《${titles[bi]}》`), createEl('small', undefined, `${counts[bi]} 评`));
          btn.addEventListener('click', () => selectBook(bi, true));
          list.append(btn);
        });
        inspector.append(list);

        appendSubList(group, selection.fid, true);
        return;
      }
    }

    // 3) 大群岛锁定视图（悬停子群不会替换此面板）
    if (selection.type === 'group') {
      const g = groups[selection.gid];
      inspector.append(makeHeader(g.name, g.id));
      const stats = createEl('div', 'stats');
      stats.innerHTML = `<span>收录 <b>${g.n.toLocaleString('zh-CN')}</b> 本</span><span>下辖 <b>${g.subs.length}</b> 个子群</span>`;
      inspector.append(stats);

      inspector.append(createEl('div', 'sectionTitle', '常见标签'));
      const chips = createEl('div', 'chips');
      g.baseline.slice(0, 5).forEach((b) => chips.append(createEl('span', 'chip', `${b.tag} ${Math.round(b.pct)}%`)));
      inspector.append(chips);

      appendSubList(g, -1, false);
      return;
    }

    // 4) 默认未选中态：仅展示六大群岛目录
    const count = groups.reduce((sum, g) => sum + g.n, 0);
    inspector.append(makeHeader('附录 · 共评阅读地图'));
    inspector.append(createEl('p', 'method', '两本书的共同评论者越多，彼此拉得越近。给了几星不影响位置。'));
    inspector.append(createEl('div', 'sectionTitle', '六大聚落（单击选中并放大）'));
    const gList = createEl('div', 'list');
    for (const g of groups) {
      const btn = createEl('button');
      btn.type = 'button';
      const labelWrap = createEl('span', 'rowLabel');
      const dot = createEl('i');
      dot.style.background = clusterColors[g.id];
      labelWrap.append(dot, createEl('span', undefined, g.name));
      btn.append(labelWrap, createEl('small', undefined, `${g.n.toLocaleString('zh-CN')} 本`));
      btn.addEventListener('pointerenter', () => {
        if (hoverGroup !== g.id) {
          hoverGroup = g.id;
          draw();
        }
      });
      btn.addEventListener('pointerleave', () => {
        if (hoverGroup === g.id) {
          hoverGroup = -1;
          draw();
        }
      });
      btn.addEventListener('click', () => selectIsland(g.id));
      gList.append(btn);
    }
    inspector.append(gList);
    inspector.append(createEl('p', 'mapTip', `图中展示六个大聚落，共 ${count.toLocaleString('zh-CN')} 本。全站 41,760 本书都可以搜。`));
  }

  function draw() {
    const theme = getThemeColors(canvas);
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, CW, CH);
    clearHtml(edgeWrap);
    groupLabels.length = 0;
    subLabelBoxes = [];
    bookLabelBoxes = [];

    const lvl = zoomLevel();
    const selGroup = selectedGroupId();
    const actSub = displaySubId();
    const selectedBook = focusedBook();

    const sx0 = (0 - camX) * baseScale * camZ + CW * 0.5;
    const sy0 = (0 - camY) * baseScale * camZ + CH * 0.5;
    const sw = W * baseScale * camZ;
    const sh = H * baseScale * camZ;

    const dimAll = selectedBook >= 0;
    const useVector = camZ >= 1.75 || actSub >= 0;

    if (!useVector) {
      const cache = getLayerCache(theme.dark);
      if (dimAll) {
        ctx.globalAlpha = theme.dark ? 0.36 : 0.3;
        ctx.drawImage(cache.fog, sx0, sy0, sw, sh);
      }
      else {
        const focusG = hoverGroup >= 0 ? hoverGroup : selGroup;
        for (let g = 0; g < 6; g++) {
          ctx.globalAlpha = focusG < 0 ? 0.92 : g === focusG ? 1 : 0.14;
          ctx.drawImage(cache.groups[g], sx0, sy0, sw, sh);
        }
      }
      ctx.globalAlpha = 1;
    }
    else {
      const [vx0, vy0] = screenToWorld(-20, -20);
      const [vx1, vy1] = screenToWorld(CW - 430, CH + 20);
      const rScale = Math.min(2.4, 0.85 + camZ * 0.22);
      const highlightIdxs: number[] = [];

      // 第一遍：背景点与未选中子群压暗
      for (let i = 0; i < N; i++) {
        const g = g0[i];
        if (g >= 6) continue;
        const wx = xs[i];
        const wy = ys[i];
        if (wx < vx0 || wx > vx1 || wy < vy0 || wy > vy1) continue;
        if (!dimAll && actSub >= 0 && s0[i] === actSub) {
          highlightIdxs.push(i);
          continue;
        }
        const [px, py] = worldToScreen(wx, wy);
        let alpha = 0.68;
        if (dimAll) alpha = 0.28;
        else if (actSub >= 0) alpha = 0.08;
        else if (selGroup >= 0 && g !== selGroup) alpha = 0.14;
        const sz = (1.5 + (cbin[i] / 31) * 2.3) * rScale;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = dimAll ? theme.mutedInk : clusterColors[g];
        ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
      }

      // 第二遍：把当前聚焦子群的点画在最上层，交错区域也能一眼剥离出来
      if (highlightIdxs.length) {
        for (const i of highlightIdxs) {
          const [px, py] = worldToScreen(xs[i], ys[i]);
          const r = (1.1 + (cbin[i] / 31) * 1.45) * rScale;
          ctx.globalAlpha = 0.94;
          ctx.fillStyle = clusterColors[g0[i]];
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    // 全景群岛标签 / 中景子群标签（带防碰撞 + 命中盒记录）
    if (!dimAll) {
      if (lvl === 1) {
        const focusG = hoverGroup >= 0 ? hoverGroup : selGroup;
        for (const g of groups) {
          const [px, py] = worldToScreen(g.cx, g.cy);
          const isH = g.id === focusG;
          if (focusG >= 0 && !isH) ctx.globalAlpha = 0.32;
          ctx.font = '600 19px sans-serif';
          groupLabels.push({ gid: g.id, x: px, y: py, halfWidth: ctx.measureText(g.name).width / 2 + 8 });
          drawPill(ctx, g.name, px, py, clusterColors[g.id], theme, 19, isH);
          ctx.globalAlpha = 1;
        }
      }
      else if (lvl === 2) {
        const candidates: { g: GroupFact; s: SubFact; px: number; py: number }[] = [];
        for (const g of groups) {
          for (const s of g.subs) {
            const [px, py] = worldToScreen(s.cx, s.cy);
            if (px < 70 || py < 95 || px > CW - 490 || py > CH - 55) continue;
            candidates.push({ g, s, px, py });
          }
        }
        candidates.sort((a, b) => {
          const pa = (a.s.fid === actSub ? 2 : 0) + (a.g.id === selGroup ? 1 : 0);
          const pb = (b.s.fid === actSub ? 2 : 0) + (b.g.id === selGroup ? 1 : 0);
          if (pa !== pb) return pb - pa;
          return b.s.n - a.s.n;
        });

        const placed: [number, number, number, number][] = [];
        for (const { g, s, px, py } of candidates) {
          const label = s.name.split('（')[0];
          const isH = s.fid === actSub;
          const isHoveredOther = selection.type === 'sub' && hoverSub === s.fid && !isH;
          const fs = isH ? 16 : isHoveredOther ? 15 : 14;
          ctx.font = `${isH || isHoveredOther ? 700 : 600} ${fs}px sans-serif`;
          const bw = ctx.measureText(label).width + 20;
          const bh = fs + 12;
          let lx = px;
          let ly = py;
          for (const [dx, dy] of [[0, 0], [0, -24], [0, 24], [70, 0], [-70, 0], [0, -48], [0, 48], [90, -24], [-90, 24]]) {
            const cx = Math.max(bw * 0.5 + 24, Math.min(CW - 470 - bw * 0.5, px + dx));
            const cy = Math.max(96, Math.min(CH - 40, py + dy));
            if (!placed.some(([ux, uy, uw, uh]) => Math.abs(cx - ux) < (bw + uw) * 0.5 + 6 && Math.abs(cy - uy) < (bh + uh) * 0.5 + 4)) {
              lx = cx;
              ly = cy;
              break;
            }
          }
          placed.push([lx, ly, bw, bh]);
          subLabelBoxes.push({
            fid: s.fid,
            x0: lx - bw * 0.5 - 8,
            y0: ly - bh * 0.5 - 6,
            x1: lx + bw * 0.5 + 8,
            y1: ly + bh * 0.5 + 6,
            cx: lx,
            cy: ly,
          });
          if (actSub >= 0 && !isH && !isHoveredOther) ctx.globalAlpha = 0.25;
          else if (actSub < 0 && selGroup >= 0 && g.id !== selGroup) ctx.globalAlpha = 0.34;
          drawPill(ctx, label, lx, ly, clusterColors[g.id], theme, fs, isH);
          ctx.globalAlpha = 1;
        }
      }
      else {
        // L3 未锁定单书时，标出视口内最热门的前 16 本书名（可直接点击）
        const [vx0, vy0] = screenToWorld(60, 110);
        const [vx1, vy1] = screenToWorld(CW - 490, CH - 60);
        const placed: [number, number][] = [];
        for (let i = 0; i < N && placed.length < 16; i++) {
          if (g0[i] >= 6) continue;
          if (xs[i] < vx0 || xs[i] > vx1 || ys[i] < vy0 || ys[i] > vy1) continue;
          const [px, py] = worldToScreen(xs[i], ys[i]);
          if (placed.some(([ux, uy]) => Math.abs(ux - px) < 150 && Math.abs(uy - py) < 34)) continue;
          placed.push([px, py]);
          const isH = i === hoverBook;
          const label = `《${titles[i]}》`;
          ctx.font = `${isH ? 700 : 600} ${isH ? 15 : 13}px sans-serif`;
          const bw = ctx.measureText(label).width + 18;
          bookLabelBoxes.push({ bi: i, x0: px - bw * 0.5, y0: py - 26, x1: px + bw * 0.5, y1: py - 2 });
          drawPill(ctx, label, px, py - 14, clusterColors[g0[i]], theme, isH ? 15 : 13, isH);
        }
      }
    }

    // L3 锁定单书：绘制贝塞尔弧线 + 屏外方向跳转标
    if (dimAll) {
      const i = selectedBook;
      const [sx, sy] = worldToScreen(xs[i], ys[i]);
      const nbrs = getBookNeighbors(i);
      const maxCo = Math.max(1, ...nbrs.map(([, co]) => Math.abs(co)));
      const safeLeft = 90;
      const safeRight = CW - 490;
      const safeTop = 108;
      const safeBottom = CH - 84;
      const points = nbrs.filter(([j]) => xs[j] >= 0).map(([j, co]) => {
        const [tx, ty] = worldToScreen(xs[j], ys[j]);
        return { j, co, tx, ty };
      });
      const title = `《${titles[i]}》`;
      ctx.font = '700 20px sans-serif';
      const titleWidth = ctx.measureText(title).width + 26;
      const titleX = Math.max(22 + titleWidth / 2, Math.min(CW - 472 - titleWidth / 2, sx));
      const titleY = sy < safeTop + 36 ? sy + 36 : sy - 36;
      const placedNbr: [number, number, number][] = [[titleX, titleY, titleWidth], [sx, sy, 34]];
      // 先画线，再绘制端点和书名，长连线就不会压在书名上。
      for (const [idx, { j, co, tx, ty }] of points.entries()) {
        const dx = tx - sx;
        const dy = ty - sy;
        const dist = Math.hypot(dx, dy) || 1;
        const bend = Math.min(90, dist * 0.16) * (idx % 2 === 0 ? 1 : -1);
        const cpx = (sx + tx) * 0.5 - (dy / dist) * bend;
        const cpy = (sy + ty) * 0.5 + (dx / dist) * bend;

        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cpx, cpy, tx, ty);
        ctx.strokeStyle = edgeColor(j);
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = 2 + (Math.abs(co) / maxCo) * 3.0;
        ctx.stroke();
      }

      for (const { j, co, tx, ty } of points) {
        const inside = tx >= safeLeft && tx <= safeRight && ty >= safeTop && ty <= safeBottom;
        if (inside) {
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(tx, ty, 7, 0, Math.PI * 2);
          ctx.fillStyle = edgeColor(j);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = theme.paper;
          ctx.stroke();
          const label = `《${titles[j]}》${co ? ` · ${weightText(co)}` : ''}`;
          ctx.font = '600 18px sans-serif';
          const bw = ctx.measureText(label).width + 24;
          // 缩回全景时，一批书可能只隔几个像素。把书名向两侧排开，保留点的真实位置。
          const side = tx < sx ? -1 : 1;
          const offset = bw / 2 + 18;
          let lx = tx;
          let ly = ty;
          let cost = Infinity;
          for (const dx of [side * offset, -side * offset, 0]) {
            const x = Math.max(20 + bw / 2, Math.min(CW - 470 - bw / 2, tx + dx));
            for (let k = 0; k <= 26; k++) {
              const dy = Math.ceil(k / 2) * (k % 2 ? -36 : 36);
              const y = ty + dy;
              if (y < safeTop || y > safeBottom) continue;
              const penalty = Math.abs(dy) + (dx === 0 ? 12 : Math.sign(dx) === side ? 0 : 42);
              if (penalty >= cost) break;
              if (placedNbr.some(([px, py, pw]) => Math.abs(x - px) < (bw + pw) / 2 + 8 && Math.abs(y - py) < 34)) continue;
              if (points.some((p) => Math.abs(x - p.tx) < bw / 2 + 10 && Math.abs(y - p.ty) < 23)) continue;
              lx = x;
              ly = y;
              cost = penalty;
              break;
            }
          }
          const endX = Math.max(lx - bw / 2, Math.min(lx + bw / 2, tx));
          const endY = ly + Math.sign(ty - ly) * Math.min(12, Math.abs(ty - ly));
          if (Math.hypot(endX - tx, endY - ty) > 21) {
            ctx.strokeStyle = edgeColor(j);
            ctx.lineWidth = 1.3;
            ctx.globalAlpha = 0.65;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(endX, endY);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          placedNbr.push([lx, ly, bw]);
          bookLabelBoxes.push({ bi: j, x0: lx - bw * 0.5, y0: ly - 14, x1: lx + bw * 0.5, y1: ly + 14 });
          drawPill(ctx, label, lx, ly, edgeColor(j), theme, 18, false);
        }
        else {
          const cx = (safeLeft + safeRight) * 0.5;
          const cy = (safeTop + safeBottom) * 0.5;
          const vx = tx - cx;
          const vy = ty - cy;
          const scaleEdge = Math.min(
            Math.abs(((vx > 0 ? safeRight : safeLeft) - cx) / (vx || 1)),
            Math.abs(((vy > 0 ? safeBottom : safeTop) - cy) / (vy || 1)),
          );
          const text = `↗ 《${titles[j].slice(0, 10)}》${co ? ` (${weightText(co)})` : ''}`;
          ctx.font = '500 19px sans-serif';
          const width = ctx.measureText(text).width + 36;
          const ex = Math.max(safeLeft + width / 2, Math.min(safeRight - width / 2, cx + vx * scaleEdge));
          const baseY = Math.max(safeTop + 20, Math.min(safeBottom - 20, cy + vy * scaleEdge));
          // 好恶图中多条斥力线可能从同一侧出界。向上下两侧找空位，贴底时也能单独点击。
          let ey = baseY;
          for (let k = 0; k < 36; k++) {
            const y = baseY + Math.ceil(k / 2) * (k % 2 ? -46 : 46);
            if (y < safeTop + 20 || y > safeBottom - 20) continue;
            if (placedNbr.some(([px, py, pw]) => Math.abs(ex - px) < (pw + width) / 2 && Math.abs(y - py) < 43)) continue;
            ey = y;
            break;
          }
          placedNbr.push([ex, ey, width]);
          const pill = createEl('button', undefined, text);
          pill.type = 'button';
          pill.style.borderColor = edgeColor(j);
          pill.style.left = `${ex}px`;
          pill.style.top = `${ey}px`;
          pill.addEventListener('click', () => selectBook(j, true));
          edgeWrap.append(pill);
        }
      }

      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(sx, sy, 12, 0, Math.PI * 2);
      ctx.fillStyle = accentColor;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = theme.paper;
      ctx.stroke();
      if (sx >= 0 && sx < CW - 450) drawPill(ctx, title, titleX, titleY, accentColor, theme, 20, true);
    }
  }

  function animate() {
    const dx = targetX - camX;
    const dy = targetY - camY;
    const dz = targetZ - camZ;
    camX += dx * 0.22;
    camY += dy * 0.22;
    camZ += dz * 0.22;
    draw();
    if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15 || Math.abs(dz) > 0.004) {
      raf = requestAnimationFrame(animate);
    }
    else {
      camX = targetX;
      camY = targetY;
      camZ = targetZ;
      raf = 0;
      draw();
    }
  }

  function kick() {
    if (!raf) raf = requestAnimationFrame(animate);
  }

  function hitGroup(sx: number, sy: number) {
    // 在重叠区域，直接点聚落名称应当优先选中该名称对应的聚落。
    const label = groupLabels.find(({ x, y, halfWidth }) => Math.abs(sx - x) <= halfWidth && Math.abs(sy - y) <= 15);
    if (label) return label.gid;
    const [wx, wy] = screenToWorld(sx, sy);
    return sampleL1(wx, wy);
  }

  function hitSubcluster(sx: number, sy: number): { fid: number; onLabel: boolean } {
    for (let k = subLabelBoxes.length - 1; k >= 0; k--) {
      const b = subLabelBoxes[k];
      if (sx >= b.x0 && sx <= b.x1 && sy >= b.y0 && sy <= b.y1) {
        return { fid: b.fid, onLabel: true };
      }
    }
    const selG = selectedGroupId();
    let bestFid = -1;
    let bestD = 58;
    for (const b of subLabelBoxes) {
      const info = subByFid.get(b.fid);
      const bias = info && selG >= 0 && info.group.id === selG ? 0.72 : 1;
      const d = Math.hypot(sx - b.cx, sy - b.cy) * bias;
      if (d < bestD) {
        bestD = d;
        bestFid = b.fid;
      }
    }
    if (bestFid >= 0) return { fid: bestFid, onLabel: false };
    const [wx, wy] = screenToWorld(sx, sy);
    return { fid: sampleL2(wx, wy), onLabel: false };
  }

  function findNearestBook(sx: number, sy: number): number {
    for (const b of bookLabelBoxes) {
      if (sx >= b.x0 && sx <= b.x1 && sy >= b.y0 && sy <= b.y1) return b.bi;
    }
    const [wx, wy] = screenToWorld(sx, sy);
    const focus = focusedBook();
    if (focus >= 0) {
      // 只命中画出来的关联点。灰色背景书不能抢走当前选择。
      let best = -1;
      let distance = 15;
      for (const [i] of getBookNeighbors(focus)) {
        const [px, py] = worldToScreen(xs[i], ys[i]);
        const d = Math.hypot(px - sx, py - sy);
        if (d < distance) {
          best = i;
          distance = d;
        }
      }
      return best;
    }
    const maxWDist = 22 / (baseScale * camZ);
    const maxD2 = maxWDist * maxWDist;
    let best = -1;
    let bestScore = Infinity;
    for (let i = 0; i < N; i++) {
      if (g0[i] >= 6) continue;
      const d2 = (xs[i] - wx) ** 2 + (ys[i] - wy) ** 2;
      if (d2 < maxD2) {
        const score = d2 / (1 + cbin[i] * 0.08);
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      }
    }
    return best;
  }

  function getScreenXY(e: MouseEvent | WheelEvent) {
    const rect = canvas.getBoundingClientRect();
    return [((e.clientX - rect.left) / rect.width) * CW, ((e.clientY - rect.top) / rect.height) * CH] as const;
  }

  root.addEventListener('wheel', (e) => {
    if (e.target !== canvas && !edgeWrap.contains(e.target as Node)) return;
    e.preventDefault();
    const [sx, sy] = getScreenXY(e);
    const [wx, wy] = screenToWorld(sx, sy);
    const factor = e.deltaY < 0 ? 1.28 : 1 / 1.28;
    const nextZ = Math.max(0.85, Math.min(12, targetZ * factor));
    if ((selection.type === 'group' || selection.type === 'sub') && nextZ < 1.75) clearSelection();
    window.clearTimeout(dwellTimer);
    pendingZone = hoverGroup = hoverSub = hoverBook = -1;
    targetZ = nextZ;
    targetX = wx - (sx - CW * 0.5) / (baseScale * nextZ);
    targetY = wy - (sy - CH * 0.5) / (baseScale * nextZ);
    // 即使从地图边缘开始缩小，回到全景时也要让跨聚落的连线两端都落在视窗内。
    if (focusedBook() >= 0 && nextZ <= 1) {
      targetX = W * 0.5 + 215 / (baseScale * nextZ);
      targetY = H * 0.5 - 22 / (baseScale * nextZ);
    }
    kick();
  }, { signal, passive: false });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const [sx, sy] = getScreenXY(e);
    dragging = true;
    moved = false;
    downX = sx;
    downY = sy;
    startCamX = camX;
    startCamY = camY;
    canvas.dataset.dragging = 'true';
    canvas.setPointerCapture(e.pointerId);
  }, { signal });

  canvas.addEventListener('pointermove', (e) => {
    const [sx, sy] = getScreenXY(e);
    if (dragging) {
      const dx = sx - downX;
      const dy = sy - downY;
      if (Math.hypot(dx, dy) > 6) moved = true;
      camX = startCamX - dx / (baseScale * camZ);
      camY = startCamY - dy / (baseScale * camZ);
      targetX = camX;
      targetY = camY;
      draw();
      return;
    }

    if (focusedBook() >= 0) {
      const b = findNearestBook(sx, sy);
      canvas.style.cursor = b >= 0 ? 'pointer' : 'grab';
      return;
    }

    const lvl = zoomLevel();
    if (lvl === 3) {
      const b = findNearestBook(sx, sy);
      canvas.style.cursor = b >= 0 ? 'pointer' : 'grab';
      if (b !== hoverBook) {
        hoverBook = b;
        draw();
      }
      return;
    }

    if (lvl === 1) {
      const hit = hitGroup(sx, sy);
      canvas.style.cursor = hit >= 0 ? 'pointer' : 'grab';
      if (hit === pendingZone) return;
      pendingZone = hit;
      window.clearTimeout(dwellTimer);
      dwellTimer = window.setTimeout(() => {
        if (hoverGroup !== pendingZone) {
          hoverGroup = pendingZone;
          draw();
        }
      }, 70);
      return;
    }

    // L2：悬停仅预览画布高亮，绝不替换已锁定的右侧面板
    const { fid, onLabel } = hitSubcluster(sx, sy);
    canvas.style.cursor = fid >= 0 ? 'pointer' : 'grab';
    if (fid === pendingZone) return;
    pendingZone = fid;
    window.clearTimeout(dwellTimer);
    dwellTimer = window.setTimeout(() => {
      if (hoverSub !== pendingZone) {
        hoverSub = pendingZone;
        draw();
      }
    }, onLabel ? 20 : 65);
  }, { signal });

  canvas.addEventListener('pointerleave', () => {
    window.clearTimeout(dwellTimer);
    pendingZone = -1;
    let changed = false;
    if (hoverGroup !== -1) { hoverGroup = -1; changed = true; }
    if (hoverSub !== -1) { hoverSub = -1; changed = true; }
    if (hoverBook !== -1) { hoverBook = -1; changed = true; }
    if (changed) draw();
  }, { signal });

  canvas.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    canvas.dataset.dragging = 'false';
    if (moved) return;

    const [sx, sy] = getScreenXY(e);
    const lvl = zoomLevel();
    if (focusedBook() >= 0 || lvl === 3) {
      const b = findNearestBook(sx, sy);
      if (b >= 0) selectBook(b, false);
      return;
    }

    if (lvl === 1) {
      const g = hitGroup(sx, sy);
      if (g >= 0) selectIsland(g);
    }
    else {
      const { fid } = hitSubcluster(sx, sy);
      if (fid >= 0) selectSubcluster(fid, false);
    }
  }, { signal });

  canvas.addEventListener('dblclick', (e) => {
    const [sx, sy] = getScreenXY(e);
    const [wx, wy] = screenToWorld(sx, sy);
    flyTo(wx, wy, Math.min(10, targetZ * 1.8));
  }, { signal });

  // 搜索 41,760 本书
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    clearHtml(searchDrop);
    if (!q) {
      searchDrop.hidden = true;
      return;
    }
    const prefix: number[] = [];
    const contains: number[] = [];
    for (let i = 0; i < N; i++) {
      const t = titles[i].toLowerCase();
      const a = authors[i].toLowerCase();
      if (t.startsWith(q)) prefix.push(i);
      else if (t.includes(q) || a.includes(q)) contains.push(i);
      if (prefix.length >= 8) break;
    }
    const matches = [...prefix, ...contains].slice(0, 8);
    if (!matches.length) {
      searchDrop.hidden = false;
      const empty = createEl('button', undefined, '未找到匹配书名或作者');
      empty.disabled = true;
      searchDrop.append(empty);
      return;
    }
    searchDrop.hidden = false;
    for (const bi of matches) {
      const btn = createEl('button');
      btn.type = 'button';
      btn.append(
        createEl('span', undefined, `《${titles[bi]}》`),
        createEl('small', undefined, `${authors[bi]} · ${counts[bi]}评`),
      );
      btn.addEventListener('click', () => {
        searchInput.value = '';
        searchDrop.hidden = true;
        selectBook(bi, true);
      });
      searchDrop.append(btn);
    }
  }, { signal });

  clearBtn.addEventListener('click', clearSelection, { signal });
  resetBtn.addEventListener('click', resetAll, { signal });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && selection.type !== 'none') {
      clearSelection();
    }
  }, { signal });

  signal.addEventListener('abort', () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(dwellTimer);
  });

  syncActionButtons();
  renderInspector();
  draw();
  return draw;
}

function setupScene(root: HTMLElement, signal: AbortSignal): () => void {
  const kind = root.dataset.atlasScene;
  if (kind === 'primer') return setupPrimer(root);
  if (kind === 'fog') return setupFog(root);
  if (kind === 'yuanqiu') return setupYuanqiu(root, signal);
  if (kind === 'timeline') return setupTimeline(root, signal);
  if (kind === 'authors') return setupAuthors(root);
  if (kind === 'island') return setupOtakuIsland(root);
  if (kind === 'bridge') return setupBridge(root);
  if (kind === 'zoom-yuanqiu') return setupZoomIsland(root);
  if (kind === 'full') return setupFullAtlas(root, signal);
  return () => {};
}

// 复用放映器的跳页进度条。按锚点定位，无须在插页后同步修改页码。
function bindAtlasLinks(signal: AbortSignal) {
  const seek = document.querySelector<HTMLInputElement>('nav[aria-label="幻灯片导航"] input[type="range"]');
  if (!seek) return;
  const sections = Array.from(document.querySelectorAll('[data-slide-section]'));
  const jump = (hash: string) => {
    const target = document.getElementById(hash.slice(1))?.closest('[data-slide-section]');
    if (!target) return;
    const index = sections.indexOf(target);
    if (index < 0) return;
    seek.valueAsNumber = index + 1;
    seek.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const links = document.querySelectorAll<HTMLAnchorElement>('[data-atlas-link]');
  links.forEach((a) => a.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    jump(a.hash);
  }, { signal }));
  // 也支持复制链接或在新标签页单独打开附录。
  if (location.hash.startsWith('#reading-') && document.getElementById(location.hash.slice(1))) {
    if (seek.max === String(sections.length)) jump(location.hash);
    else {
      const ready = new MutationObserver(() => {
        if (seek.max !== String(sections.length)) return;
        ready.disconnect();
        jump(location.hash);
      });
      ready.observe(seek, { attributes: true, attributeFilter: ['max'] });
      signal.addEventListener('abort', () => ready.disconnect(), { once: true });
    }
  }
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#reading-')) jump(location.hash);
  }, { signal });
}

function active() {
  const events = new AbortController();
  bindAtlasLinks(events.signal);
  const redraws = Array.from(document.querySelectorAll<HTMLElement>('[data-atlas-scene]'), (root) => setupScene(root, events.signal));
  const refresh = () => {
    layerCache = undefined;
    redraws.forEach((fn) => fn());
  };
  const theme = new MutationObserver(refresh);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refresh, { signal: events.signal });
  return () => {
    events.abort();
    theme.disconnect();
  };
}

const script = document.currentScript;
const currentScript = script?.getAttribute('data-script-src') ?? script?.getAttribute('src');
if (ModuleLoader && currentScript) {
  ModuleLoader.install({ currentScript, active });
}
else {
  active();
}
