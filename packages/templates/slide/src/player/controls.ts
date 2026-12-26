import { bindSwipe } from './swipe';

interface PlayerControlOptions {
  presentation: HTMLElement;
  card: HTMLElement;
  hint: HTMLElement;
  retry: HTMLButtonElement;
  play: HTMLButtonElement;
  signal: AbortSignal;
  isReady: () => boolean;
  navigate: (direction: -1 | 1) => void;
  resize: () => void;
}

/** 把点击、键盘、触摸和全屏操作绑定到播放器，共用实例的取消信号。 */
export function bindPlayerControls({
  presentation,
  card,
  hint,
  retry,
  play,
  signal,
  isReady,
  navigate,
  resize,
}: PlayerControlOptions) {
  const options = { signal };
  const fullscreen = () => document.fullscreenElement === presentation;
  const interactive = (target: EventTarget | null) => target instanceof Element
    && !!target.closest('a, button, input, textarea, select, [contenteditable="true"], [data-slide-interactive]');
  const canNavigate = (target: EventTarget | null) => isReady()
    && !interactive(target)
    && !window.getSelection()?.toString();
  const navigateFromPointer = (direction: -1 | 1) => {
    if (window.getSelection()?.toString()) {
      return;
    }

    card.focus({ preventScroll: true });
    navigate(direction);
  };

  bindSwipe(card, {
    signal,
    canStart: (event) => (event.pointerType === 'touch' || fullscreen()) && canNavigate(event.target),
    onSwipe: navigateFromPointer,
  });

  card.addEventListener('click', (event) => {
    if (!fullscreen() || !canNavigate(event.target)) {
      return;
    }

    navigateFromPointer(1);
  }, options);
  document.addEventListener('keydown', (event) => {
    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;

    if (!direction || !isReady() || event.isComposing
      || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
      || window.getSelection()?.toString()) {
      return;
    }

    // 点击翻页按钮后仍可继续使用方向键，页码输入框和进度条保留原生键盘操作。
    const playerButton = event.target instanceof HTMLButtonElement
      && presentation.contains(event.target);

    if (playerButton || !interactive(event.target)) {
      event.preventDefault();
      navigate(direction);
    }
  }, options);
  retry.addEventListener('click', () => window.location.reload(), options);
  play.addEventListener('click', async () => {
    try {
      if (fullscreen()) {
        await document.exitFullscreen();
      }
      else {
        await presentation.requestFullscreen();
      }

      card.focus({ preventScroll: true });
    }
    catch {
      play.title = '浏览器未能进入全屏，可以继续在此翻页';
    }
  }, options);
  let hintTimer = 0;
  signal.addEventListener('abort', () => window.clearTimeout(hintTimer), { once: true });
  document.addEventListener('fullscreenchange', () => {
    const label = fullscreen() ? '退出放映（Esc）' : '全屏放映';
    play.setAttribute('aria-label', label);
    play.title = label;
    window.clearTimeout(hintTimer);
    hint.hidden = !fullscreen();

    if (fullscreen()) {
      hintTimer = window.setTimeout(() => {
        hint.hidden = true;
      }, 3000);
    }

    resize();
  }, options);
}
