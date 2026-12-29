import { type RefObject, useCallback, useEffect, useRef } from 'react';

/**
 * Keeps focus on the page the user picked from an ellipsis menu: once that page becomes active,
 * its control takes focus if focus fell to the body or stayed on the ellipsis matched by
 * `ellipsisSelector` inside `containerRef`.
 */
export function usePageFocusAfterPick(
  activePage: number,
  containerRef: RefObject<HTMLElement | null>,
  ellipsisSelector: string,
) {
  const pageElements = useRef(new Map<number, HTMLElement>());
  const pendingPage = useRef<number | null>(null);

  useEffect(() => {
    const page = pendingPage.current;
    pendingPage.current = null;
    if (page === null || page !== activePage) return;

    const element = pageElements.current.get(page);
    if (!element) return;

    const { activeElement, body } = element.ownerDocument;
    const focusIsOnEllipsis =
      activeElement?.closest(ellipsisSelector) && containerRef.current?.contains(activeElement);

    if (activeElement === body || focusIsOnEllipsis) {
      element.focus({ preventScroll: true });
    }
  }, [activePage, containerRef, ellipsisSelector]);

  const registerPage = useCallback((page: number, element: HTMLElement | null) => {
    if (element) {
      pageElements.current.set(page, element);
    } else {
      pageElements.current.delete(page);
    }
  }, []);

  const focusPageWhenActive = useCallback((page: number | null) => {
    pendingPage.current = page;
  }, []);

  const getPageElement = useCallback((page: number) => pageElements.current.get(page), []);

  return { registerPage, focusPageWhenActive, getPageElement };
}
