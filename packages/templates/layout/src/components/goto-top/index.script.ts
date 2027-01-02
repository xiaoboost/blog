import { ModuleLoader } from '@blog/context/web';
import { mediaPhoneQuery } from '@blog/styles/common';
import { getCurrentScriptSrc } from '@blog/web';
import { scrollTopLimit, revealDistance, idleDelay } from './constant';

import styles from './index.jss';

function active() {
  const container = document.body.querySelector<HTMLElement>(`.${styles.classes.gotoTop}`);

  if (!container) {
    return () => {};
  }

  const phone = window.matchMedia(mediaPhoneQuery);
  const events = new AbortController();
  const { signal } = events;
  let origin = window.scrollY;
  let timer = 0;

  // 宽屏越过阈值后始终显示，切换屏幕宽度时重置手机端的滚动方向。
  const reset = () => {
    window.clearTimeout(timer);
    origin = window.scrollY;
    container.toggleAttribute('inert', phone.matches || origin <= scrollTopLimit);
  };
  const hide = () => {
    if (!container.inert && !container.matches(':focus-within')) {
      container.inert = true;
    }
  };

  const onScroll = () => {
    const top = window.scrollY;

    if (!phone.matches || top <= scrollTopLimit) {
      reset();
      return;
    }

    if (top > origin) {
      origin = top;
      hide();
      return;
    }

    if (container.inert) {
      if (origin - top < revealDistance) {
        return;
      }

      container.inert = false;
    }

    origin = top;
    window.clearTimeout(timer);
    timer = window.setTimeout(hide, idleDelay);
  };

  reset();
  phone.addEventListener('change', reset, { signal });
  window.addEventListener('scroll', onScroll, { passive: true, signal });
  container.addEventListener('focusout', () => {
    if (phone.matches) {
      hide();
    }
  }, { signal });
  container.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }, { signal });

  return () => {
    events.abort();
    window.clearTimeout(timer);
  };
}

if (process.env.NODE_ENV === 'development' && ModuleLoader) {
  ModuleLoader.install({
    currentScript: getCurrentScriptSrc(),
    active,
  });
}
else {
  active();
}
