import { useEffect } from 'react';

const REVEAL_SELECTOR = '.reveal, .reveal-left, .reveal-right, .reveal-zoom';

export function useReveal(deps: ReadonlyArray<unknown> = []): void {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    if (motion.matches || !('IntersectionObserver' in window)) {
      elements.forEach((el) => {
        el.classList.add('visible');
        el.classList.remove('is-above');
      });
      return;
    }

    for (const el of elements) {
      const parent = el.parentElement;
      if (parent) {
        const index = Array.from(parent.children).indexOf(el);
        el.style.setProperty('--delay', `${(Math.max(0, index) % 4) * 70}ms`);
      }
    }

    // Bi-directional observer: smoothly appears on enter & disappears on exit
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            el.classList.add('visible');
            el.classList.remove('is-above');
          } else {
            el.classList.remove('visible');
            if (entry.boundingClientRect.top < 0) {
              el.classList.add('is-above');
            } else {
              el.classList.remove('is-above');
            }
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -5% 0px',
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
