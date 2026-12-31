import { useLayoutEffect, useRef, useState } from 'react';

export const useTabsIndicator = (enabled: boolean) => {
  const [list, setList] = useState<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const rendersIndicator = enabled && list !== null;

  useLayoutEffect(() => {
    const indicator = indicatorRef.current;
    if (!rendersIndicator || !indicator) return;

    const controller = new AbortController();
    const { signal } = controller;
    let lastActive: HTMLElement | null = null;

    const resizeObserver = new ResizeObserver(() => measure());

    const measure = () => {
      list.querySelectorAll('[role="tab"]').forEach((item) => resizeObserver.observe(item));

      const active = list.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
      if (!active) {
        indicator.style.opacity = '0';
        return;
      }

      const moved = lastActive !== null && lastActive !== active;
      lastActive = active;

      Object.assign(indicator.style, {
        width: `${active.offsetWidth}px`,
        transform: `translateX(${active.offsetLeft}px)`,
        opacity: active.hasAttribute('data-disabled') ? '0' : '',
        transitionProperty: moved ? '' : 'none',
      });
    };

    const mutationObserver = new MutationObserver(measure);

    measure();
    resizeObserver.observe(list);
    mutationObserver.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-state', 'data-disabled'],
    });
    document.fonts?.ready.then(() => !signal.aborted && measure());

    return () => {
      controller.abort();
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [rendersIndicator, list]);

  return { listRef: setList, indicatorRef, rendersIndicator };
};
