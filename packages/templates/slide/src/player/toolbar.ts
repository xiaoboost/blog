import styles from '../toolbar/index.jss';
import { type PageInfo, formatPage, getDirectory } from './navigation';
import { bindProgress } from './progress';

interface ToolbarOptions {
  toolbar: HTMLElement;
  card: HTMLElement;
  pages: PageInfo[];
  show: (index: number) => void;
  signal: AbortSignal;
}

export function bindToolbar({
  toolbar,
  card,
  pages,
  show,
  signal,
}: ToolbarOptions) {
  const s = styles.classes;
  const find = <T extends HTMLElement = HTMLElement>(name: string) => toolbar.querySelector<T>(`.${name}`)!;
  const menu = find(s.menu);
  const panel = find(s.panel);
  const list = find(s.entries);
  const chapter = find(s.chapter);
  const prev = find<HTMLButtonElement>(s.prev);
  const next = find<HTMLButtonElement>(s.next);
  const announcement = find(s.announcement);
  const input = toolbar.querySelector<HTMLInputElement>(`.${s.currentPage}`);
  const { entries, chapters } = getDirectory(pages);
  const options = { signal };
  const last = pages.length - 1;
  let current = 0;

  function close(restore = false) {
    if (panel.hidden) {
      return;
    }

    panel.hidden = true;
    menu.setAttribute('aria-expanded', 'false');

    if (restore) {
      menu.focus({ preventScroll: true });
    }
  }

  function openMenu() {
    menu.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    const focus = list.querySelector<HTMLElement>('[aria-current]') ?? list.querySelector('button')!;
    focus.focus({ preventScroll: true });
    focus.scrollIntoView({ block: 'nearest' });
  }

  menu.addEventListener('click', () => panel.hidden ? openMenu() : close(), options);
  const outside = (event: Event) => {
    const target = event.target as Node;

    if (!panel.hidden && !panel.contains(target) && !menu.contains(target)) {
      close();
    }
  };
  document.addEventListener('pointerdown', outside, options);
  document.addEventListener('focusin', outside, options);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      close(true);
    }
  }, options);
  document.addEventListener('fullscreenchange', () => close(), options);
  signal.addEventListener('abort', () => close(), { once: true });

  const items = entries.map(({ index, name }) => {
    const button = document.createElement('button');
    button.type = 'button';
    const number = document.createElement('span');
    number.textContent = formatPage(index);
    button.append(number, name);
    button.addEventListener('click', () => {
      close(true);
      show(index);
    }, options);
    return button;
  });
  list.replaceChildren(...items);
  const progress = bindProgress({
    rail: find(s.rail),
    pages,
    chapters,
    signal,
    jump: show,
    openMenu,
  });

  prev.addEventListener('click', () => show(current - 1), options);
  next.addEventListener('click', () => show(current === last ? 0 : current + 1), options);

  if (input) {
    const total = formatPage(last);
    find(s.totalPages).textContent = total;
    input.style.width = `${total.length}ch`;
    input.addEventListener('focus', () => input.select(), options);
    input.addEventListener('blur', () => {
      input.value = formatPage(current);
    }, options);
    input.addEventListener('keydown', (event) => {
      if (event.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) {
        return;
      }

      event.preventDefault();
      const value = input.value.trim();
      card.focus({ preventScroll: true });

      if (event.key === 'Enter' && /^\d+$/.test(value)) {
        show(Number(value) - 1);
      }
    }, options);
  }

  return (index: number) => {
    close();
    current = index;
    toolbar.hidden = false;
    progress(index);
    prev.disabled = index === 0;
    next.disabled = last === 0;
    next.toggleAttribute('data-end', index === last);
    next.title = index === last ? '回到封面' : '下一页';
    next.setAttribute('aria-label', next.title);

    if (input && document.activeElement !== input) {
      input.value = formatPage(index);
    }

    const active = entries.findLastIndex((entry) => entry.index <= index);
    const name = entries[active].name;
    chapter.textContent = index === 0 && !pages[0].chapter ? '封面' : name;
    menu.title = `目录 · ${chapter.textContent}`;
    items.forEach((button, i) => {
      if (active === i) {
        button.setAttribute('aria-current', 'location');
      }
      else {
        button.removeAttribute('aria-current');
      }
    });
    announcement.textContent = `第 ${index + 1} 页，共 ${pages.length} 页。${pages[index].title ?? name}`;
  };
}
