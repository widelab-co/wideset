import { useLayoutEffect, useRef, useState } from 'react';

export const useSelectionPill = (enabled: boolean) => {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const mounted = enabled && node !== null;

  useLayoutEffect(() => {
    const pill = pillRef.current;
    if (!mounted || !pill) return;

    const controller = new AbortController();
    const { signal } = controller;
    let lastSelected: HTMLElement | null = null;

    const resizeObserver = new ResizeObserver(() => measure());

    const measure = () => {
      node
        .querySelectorAll(':scope > [role="radio"]')
        .forEach((item) => resizeObserver.observe(item));

      const selected = node.querySelector<HTMLElement>(':scope > [data-state="checked"]');
      if (!selected) {
        pill.style.opacity = '0';
        return;
      }

      const moved = lastSelected !== null && lastSelected !== selected;
      lastSelected = selected;

      Object.assign(pill.style, {
        width: `${selected.offsetWidth}px`,
        height: `${selected.offsetHeight}px`,
        transform: `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`,
        opacity: selected.hasAttribute('data-disabled') ? '0' : '1',
        transitionProperty: moved ? '' : 'none',
      });
    };

    const mutationObserver = new MutationObserver(measure);

    measure();
    resizeObserver.observe(node);
    mutationObserver.observe(node, {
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
  }, [mounted, node]);

  return { ref: setNode, pillRef, mounted };
};
