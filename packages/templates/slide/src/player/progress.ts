import type { SlideMeta } from '@blog/types';
import styles from '../toolbar/index.jss';
import {
  type Entry,
  formatPage,
  pagePosition,
  seekTarget,
} from './navigation';

interface ProgressOptions {
  rail: HTMLElement;
  pages: SlideMeta['sections'];
  chapters: Entry[];
  jump: (index: number) => void;
  openMenu: () => void;
  signal: AbortSignal;
}

export function bindProgress({
  rail,
  pages,
  chapters,
  jump,
  openMenu,
  signal,
}: ProgressOptions) {
  const s = styles.classes;
  const seek = rail.querySelector('input')!;
  const tip = rail.querySelector<HTMLElement>(`.${s.tip}`)!;
  const marks = rail.querySelector<HTMLElement>(`.${s.marks}`)!;
  const options = { signal };
  const percent = (index: number) => `${pagePosition(index, pages.length) * 100}%`;
  const label = (index: number) => {
    const { chapter, title } = pages[index];
    return [`第 ${formatPage(index)} 页`, chapter || title].filter(Boolean).join('　');
  };
  const dots = chapters.map(({ index }) => {
    const dot = document.createElement('span');
    dot.style.left = percent(index);
    return dot;
  });
  marks.replaceChildren(...dots);
  seek.max = String(pages.length);
  seek.disabled = pages.length === 1;
  let current = 0;
  let drag: { pointer: number; start: number; moved: boolean } | undefined;

  function paint(index: number) {
    rail.style.setProperty('--progress', percent(index));
    dots.forEach((dot, i) => dot.toggleAttribute('data-read', chapters[i].index <= index));
  }

  function hideTip() {
    tip.hidden = true;
    dots.forEach((dot) => dot.removeAttribute('data-preview'));
  }

  function target(event: PointerEvent) {
    const rect = rail.getBoundingClientRect();
    return seekTarget(
      event.clientX - rect.left,
      rect.width,
      pages.length,
      chapters,
      event.pointerType === 'touch',
      !!drag?.moved,
    );
  }

  function preview(event: PointerEvent) {
    if (drag && drag.pointer !== event.pointerId) {
      return;
    }

    if (drag) {
      drag.moved ||= Math.abs(event.clientX - drag.start) >= 5;
    }

    const { index, crowded } = target(event);

    if (drag?.moved) {
      paint(index);
    }

    dots.forEach((dot, i) => dot.toggleAttribute('data-preview', chapters[i].index === index));
    tip.textContent = crowded ? '打开目录选择章节' : label(index);
    tip.hidden = false;
    const left = pagePosition(index, pages.length) * rail.clientWidth - tip.offsetWidth / 2;
    tip.style.left = `${Math.max(0, Math.min(rail.clientWidth - tip.offsetWidth, left))}px`;
  }

  function cancel() {
    drag = undefined;
    hideTip();
    paint(current);
  }

  rail.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || seek.disabled) {
      return;
    }

    rail.setPointerCapture(event.pointerId);
    drag = { pointer: event.pointerId, start: event.clientX, moved: false };
    preview(event);
  }, options);
  rail.addEventListener('pointermove', preview, options);
  rail.addEventListener('pointerleave', () => {
    if (!drag) {
      hideTip();
    }
  }, options);
  rail.addEventListener('lostpointercapture', cancel, options);
  rail.addEventListener('pointerup', (event) => {
    if (event.pointerId !== drag?.pointer) {
      return;
    }

    const { index, crowded } = target(event);
    cancel();

    if (crowded) {
      openMenu();
    }
    else {
      jump(index);
    }
  }, options);
  seek.addEventListener('input', () => jump(seek.valueAsNumber - 1), options);

  return (index: number) => {
    current = index;
    seek.value = String(index + 1);
    seek.setAttribute('aria-valuetext', label(index));

    if (!drag) {
      paint(index);
    }
  };
}
