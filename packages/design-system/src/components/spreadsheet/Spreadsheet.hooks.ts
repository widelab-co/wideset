import {
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react';

import { useSpreadsheetContext } from './Spreadsheet.context';
import {
  CELL_ATTRIBUTE,
  CELL_SELECTOR,
  cellAt,
  cellFor,
  columnOf,
  CONTROL_ATTRIBUTES,
  controlsAfter,
  focusFirstControl,
  reconcileMutations,
  removeAllFromTabOrder,
  rowsPerPage,
  suspendTabStops,
  svgLinksIn,
  usesArrowKeys,
} from './Spreadsheet.logic';

type ActiveCell = { id: string | null; selected: boolean };

/**
 * Which cell is the grid's one tab stop, and whether the user has selected it yet (the first tab
 * stop is not selected until the user reaches it). A store rather than state: each cell reads its
 * own slice, so moving the active cell re-renders two cells instead of the whole grid.
 */
export const createActiveCellStore = () => {
  let active: ActiveCell = { id: null, selected: false };
  const listeners = new Set<() => void>();

  return {
    get: () => active,
    set: (id: string | null, selected: boolean) => {
      if (id === active.id && selected === active.selected) return;
      active = { id, selected };
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

export type ActiveCellStore = ReturnType<typeof createActiveCellStore>;

const findCell = (table: HTMLTableElement, id: string | null) =>
  id === null ? null : table.querySelector<HTMLElement>(`[${CELL_ATTRIBUTE}="${id}"]`);

/** The roving tabindex and the selected state of one cell part. */
export const useSpreadsheetCell = () => {
  const { store } = useSpreadsheetContext();
  const id = useId();
  const state = useSyncExternalStore(
    store.subscribe,
    () => {
      const active = store.get();
      return active.id !== id ? 0 : active.selected ? 2 : 1;
    },
    () => 0,
  );

  return { [CELL_ATTRIBUTE]: id, tabIndex: state > 0 ? 0 : -1, 'aria-selected': state === 2 };
};

/**
 * Keeps the grid in step with its rows as they come and go: one cell is always the tab stop (when
 * the active cell's row or cell goes away, the cell now in its place takes over, and takes focus
 * if the removed one had it), the first `stickyColumns` cells of every row stay pinned (each at
 * the width of the pinned cells before it, measured on the first row), and `focus()` scrolls a
 * cell clear of the pinned header and columns.
 */
export const useSpreadsheetLayout = (
  scrollerRef: RefObject<HTMLDivElement | null>,
  tableRef: RefObject<HTMLTableElement | null>,
  stickyColumns: number,
  store: ActiveCellStore,
  focusWithin: RefObject<boolean>,
) => {
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const table = tableRef.current;
    if (!scroller || !table) return;

    let place: { row: number; column: number } | null = null;
    const remember = () => {
      const cell = findCell(table, store.get().id);
      const row = cell?.parentElement;
      if (cell && row instanceof HTMLTableRowElement)
        place = { row: row.rowIndex, column: columnOf(cell as HTMLTableCellElement) };
    };
    const successor = () => {
      const { rows } = table;
      if (place && rows.length) {
        const row = rows[Math.min(place.row, rows.length - 1)];
        const cell = cellAt(row, place.column) ?? row.cells[row.cells.length - 1];
        if (cell?.hasAttribute(CELL_ATTRIBUTE)) return cell;
      }
      return table.querySelector<HTMLElement>(CELL_SELECTOR);
    };

    const sync = () => {
      const active = store.get();
      if (!findCell(table, active.id)) {
        const next = successor();
        const { activeElement, body } = table.ownerDocument;
        const lostFocus = focusWithin.current && (!activeElement || activeElement === body);
        store.set(next?.getAttribute(CELL_ATTRIBUTE) ?? null, active.selected);
        if (lostFocus) next?.focus();
      }

      const edges: (number | undefined)[] = [0];
      const spans = new Map<string, { start: number; end: number; width: number }>();
      const measured: HTMLTableCellElement[] = [];
      const known = () => {
        for (let column = 1; column <= stickyColumns; column++)
          if (edges[column] === undefined) return false;
        return true;
      };
      for (const row of Array.from(table.rows)) {
        if (known()) break;
        let column = 0;
        let added = false;
        for (const cell of Array.from(row.cells)) {
          if (column >= stickyColumns) break;
          const key = `${column}:${cell.colSpan}`;
          if (!spans.has(key)) {
            spans.set(key, {
              start: column,
              end: column + cell.colSpan,
              width: cell.getBoundingClientRect().width,
            });
            measured.push(cell);
            added = true;
          }
          column += cell.colSpan;
        }
        for (let changed = added; changed;) {
          changed = false;
          for (const { start, end, width } of spans.values()) {
            const [from, to] = [edges[start], edges[end]];
            if (from !== undefined && to === undefined) edges[end] = from + width;
            else if (to !== undefined && from === undefined) edges[start] = to - width;
            else continue;
            changed = true;
          }
        }
      }
      for (let column = 1; column <= stickyColumns; column++) {
        if (edges[column] !== undefined) continue;
        const before = column - 1;
        let after = column + 1;
        while (after < edges.length && edges[after] === undefined) after++;
        const [from, to] = [edges[before] ?? 0, edges[after]];
        edges[column] = to === undefined ? from : from + (to - from) / (after - before);
      }
      const offset = (column: number) => edges[column] ?? 0;

      for (const row of Array.from(table.rows)) {
        let column = 0;
        for (const cell of Array.from(row.cells)) {
          if (column < stickyColumns) {
            cell.setAttribute('data-sticky', '');
            cell.style.left = `${offset(column)}px`;
          } else if (cell.hasAttribute('data-sticky')) {
            cell.removeAttribute('data-sticky');
            cell.style.left = '';
          }
          column += cell.colSpan;
        }
      }
      measured.forEach((cell) => resizeObserver.observe(cell));

      scroller.style.scrollPaddingTop = `${table.tHead?.offsetHeight ?? 0}px`;
      scroller.style.scrollPaddingLeft = `${offset(stickyColumns)}px`;
      remember();
    };

    const resizeObserver = new ResizeObserver(() => sync());
    resizeObserver.observe(table);
    sync();
    const unsubscribe = store.subscribe(remember);
    const mutationObserver = new MutationObserver((records) => {
      if (
        records.some(
          ({ target }) =>
            target === table || target.parentNode === table || target.nodeName === 'TR',
        )
      )
        sync();
    });
    mutationObserver.observe(table, { childList: true, subtree: true });

    return () => {
      unsubscribe();
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [scrollerRef, tableRef, stickyColumns, store, focusWithin]);
};

/**
 * Keeps the controls in the cells out of the tab order, those rendered later included, so that
 * the active cell is the grid's one tab stop (see `removeFromTabOrder`).
 */
export const useSpreadsheetControls = (tableRef: RefObject<HTMLTableElement | null>) => {
  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return;

    const observer = new MutationObserver((records) => {
      reconcileMutations(records);
      records.forEach(({ addedNodes }) =>
        addedNodes.forEach((node) => {
          if (node instanceof Element) observeSvgLinks(node);
        }),
      );
      observer.takeRecords();
    });
    const observeSvgLinks = (root: Element) =>
      svgLinksIn(root).forEach((link) => observer.observe(link, { attributes: true }));

    removeAllFromTabOrder(table);
    observer.observe(table, {
      childList: true,
      subtree: true,
      attributeFilter: CONTROL_ATTRIBUTES,
    });
    observeSvgLinks(table);
    return () => observer.disconnect();
  }, [tableRef]);
};

/**
 * Keyboard and focus for the grid (the APG grid pattern). Arrows, Home and End, Ctrl/Cmd+Home and
 * End, Page Up and Page Down move the active cell, which takes focus. Enter or F2 moves focus to
 * the first control in the cell, Tab between the cell's controls; Escape or F2 brings it back.
 * The grid is one tab stop (the controls in its cells are out of the tab order), so the browser's
 * Tab leaves it from the cell or past the cell's controls without stopping on another control,
 * and tabbing back lands on the cell the user left.
 */
export const useSpreadsheetKeyboard = (
  scrollerRef: RefObject<HTMLDivElement | null>,
  store: ActiveCellStore,
) => {
  const focusWithin = useRef(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tabTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const restoreTabOrder = useRef<(() => void) | undefined>(undefined);

  useEffect(
    () => () => {
      clearTimeout(blurTimer.current);
      clearTimeout(tabTimer.current);
      restoreTabOrder.current?.();
    },
    [],
  );

  const onBlur = (event: FocusEvent<HTMLTableElement>) => {
    const target = event.target as Node;
    clearTimeout(blurTimer.current);
    if (event.relatedTarget) {
      focusWithin.current = false;
      return;
    }
    blurTimer.current = setTimeout(() => {
      if (target.isConnected) focusWithin.current = false;
    });
  };

  const onFocus = (event: FocusEvent<HTMLTableElement>) => {
    focusWithin.current = true;
    const table = event.currentTarget;
    const target = event.target as HTMLElement;
    const cell = table.contains(target) ? target.closest<HTMLElement>(CELL_SELECTOR) : null;
    if (cell) store.set(cell.getAttribute(CELL_ATTRIBUTE), true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const table = event.currentTarget;
    const target = event.target as Element;
    if (event.defaultPrevented || !table.contains(target)) return;
    const cell = target.closest<HTMLTableCellElement>(CELL_SELECTOR);
    if (!cell) return;

    if (event.key === 'Tab') {
      if (target === cell) return;
      for (const control of controlsAfter(cell, target, event.shiftKey)) {
        control.focus();
        if (table.ownerDocument.activeElement === control) {
          event.preventDefault();
          return;
        }
      }
      const scroller = scrollerRef.current;
      if (event.shiftKey && scroller) {
        clearTimeout(tabTimer.current);
        restoreTabOrder.current?.();
        const restore = suspendTabStops(
          cell,
          scroller,
          () => store.get().id === cell.getAttribute(CELL_ATTRIBUTE),
        );
        restoreTabOrder.current = () => {
          restoreTabOrder.current = undefined;
          restore();
        };
        tabTimer.current = setTimeout(restoreTabOrder.current);
      }
      return;
    }

    if (target !== cell) {
      if (event.key === 'Escape' || event.key === 'F2') {
        event.preventDefault();
        cell.focus();
        return;
      }
      if (usesArrowKeys(target)) return;
    } else if (event.key === 'Enter' || event.key === 'F2') {
      if (focusFirstControl(cell)) event.preventDefault();
      return;
    } else if (event.key === ' ') {
      event.preventDefault();
      return;
    }

    // Keep: Alt with an arrow is the browser's history shortcut on some systems.
    if (event.altKey) return;
    const next = cellFor(table, cell, event, rowsPerPage(scrollerRef.current, table, cell));
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  return { focusWithin, onBlur, onFocus, onKeyDown };
};
