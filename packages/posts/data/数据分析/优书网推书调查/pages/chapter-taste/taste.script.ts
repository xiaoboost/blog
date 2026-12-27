import { ModuleLoader } from '@blog/context/web';
import { secondaryColor as jade } from '../constants';
import { novels, readers } from './distributions.json';

function bindChart(root: HTMLElement, signal: AbortSignal) {
  const books = root.dataset.tasteChart === 'books';
  const { marks, points } = books ? novels : readers;
  const canvas = root.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  const offsets = books
    ? [[-76, -22], [72, -22], [-126, 0], [-68, 72], [114, 102], [132, -4]]
    : [[-26, -54], [-46, -98], [-43, 61], [36, 38], [-28, -44]];
  const x = (value: number) => 70 + 221 * (value - 1);
  const y = (value: number) => 500 - 216 * value;
  function draw() {
    if (!context) return;
    const ctx = context;
    const ink = getComputedStyle(canvas).color;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 1000, 570);
    ctx.textBaseline = 'middle';
    ctx.font = '23px sans-serif';
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    for (let i = 0; i <= 4; i++) {
      const py = y(i / 2);
      const px = x(i + 1);
      ctx.globalAlpha = 0.13;
      ctx.beginPath();
      ctx.moveTo(70, py);
      ctx.lineTo(954, py);
      ctx.moveTo(px, 68);
      ctx.lineTo(px, 500);
      ctx.stroke();
      ctx.globalAlpha = 0.7;
      ctx.textAlign = 'right';
      ctx.fillText((i / 2).toFixed(1), 55, py);
      ctx.textAlign = 'center';
      ctx.fillText(String(i + 1), px, 529);
    }
    ctx.textAlign = 'left';
    ctx.fillText(books ? '评分标准差' : '个人给分的标准差', 68, 24);
    if (books) {
      for (const [index, label] of ['100–299 人评分', '300 人及以上'].entries()) {
        const cx = 564 + index * 216;
        ctx.fillStyle = jade;
        ctx.globalAlpha = index ? 0.58 : 0.24;
        ctx.beginPath();
        ctx.arc(cx, 24, index ? 7 : 4.5, 0, 2 * Math.PI);
        ctx.fill();
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = ink;
        ctx.fillText(label, cx + 17, 24);
      }
    }
    ctx.textAlign = 'right';
    if (!books) ctx.fillText(`评过至少 50 本书的 ${points.length.toLocaleString('zh-CN')} 位书友`, 947, 24);
    ctx.fillText(books ? '平均星级' : '个人平均星级', 947, 554);
    // 只有小说散点图按评分人数区分点的大小，书友数据只存均星和标准差。
    for (const [avg, sd, n] of points) {
      const small = books && n < 300;
      ctx.fillStyle = jade;
      ctx.globalAlpha = small ? 0.24 : books ? 0.58 : 0.3;
      ctx.beginPath();
      ctx.arc(x(avg / 1000), y(sd / 1000), small ? 2.4 : books ? 3.8 : 2.6, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    marks.forEach((m, i) => {
      const [dx, dy] = offsets[i];
      const px = x(m.mean);
      const py = y(m.std);
      const tx = px + dx;
      const ty = py + dy;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, 2 * Math.PI);
      ctx.fill();
      ctx.font = '24px sans-serif';
      ctx.textAlign = dx < 0 ? 'right' : 'left';
      const pos = tx + Math.sign(dx) * 5;
      const width = ctx.measureText(m.name).width;
      // 先擦出文字位置，让标签不会与散点混在一起。
      ctx.clearRect(pos - (dx < 0 ? width : 0) - 2, ty - 15, width + 5, 30);
      ctx.fillText(m.name, pos, ty);
    });
  }
  draw();
  const observer = new MutationObserver(draw);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
  observer.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  observer.observe(root.closest('[data-slide-section]')!, { attributes: true, attributeFilter: ['hidden'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw, { signal });
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}

function active() {
  const events = new AbortController();
  const { signal } = events;

  document.querySelectorAll<HTMLElement>('[data-taste-chart]').forEach(root => bindChart(root, signal));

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
