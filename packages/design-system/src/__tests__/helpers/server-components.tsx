import { act, cleanup, render } from '@testing-library/react';
import React, { type ComponentType, Suspense } from 'react';
import { prerender } from 'react-dom/static';
import { vi } from 'vitest';

import { normalizeSnapshotIds } from './stable-id-serializer';

/**
 * How a consumer's file hands Wideset parts to a parent:
 * - `direct`: the parts themselves, as in a Client Component;
 * - `wrapper`: each part inside a component of the consumer's own;
 * - `lazy`: each part as `React.lazy`, which is what the browser gets for a part written in a
 *   Server Component (a client reference).
 *
 * A parent that recognises its parts by `child.type` or `displayName` renders differently in
 * the last two.
 */
export const MODES = ['direct', 'wrapper', 'lazy'] as const;
export type Mode = (typeof MODES)[number];

type Module = { default: ComponentType };

const FORWARD_REF = Symbol.for('react.forward_ref');
const MEMO = Symbol.for('react.memo');

const isComponent = (name: string, value: unknown) => {
  if (!/^[A-Z]/.test(name)) return false;
  if (typeof value === 'function') return true;
  const kind = (value as { $$typeof?: symbol } | null)?.$$typeof;
  return kind === FORWARD_REF || kind === MEMO;
};

/** Replaces every component the package exports, and every part attached to it, by `mode`. */
export function wrapLibrary(actual: Record<string, unknown>, mode: Exclude<Mode, 'direct'>) {
  const wrapped = new Map<unknown, unknown>();

  const wrap = (name: string, Part: ComponentType): unknown => {
    if (wrapped.has(Part)) return wrapped.get(Part);
    const Wrapped =
      mode === 'lazy'
        ? React.lazy(async () => ({ default: Part }))
        : Object.assign((props: object) => <Part {...props} />, { displayName: `Own${name}` });
    wrapped.set(Part, Wrapped);
    for (const [key, value] of Object.entries(Part))
      if (isComponent(key, value))
        (Wrapped as unknown as Record<string, unknown>)[key] = wrap(key, value as ComponentType);
    return Wrapped;
  };

  return Object.fromEntries(
    Object.entries(actual).map(([key, value]) => [
      key,
      isComponent(key, value) ? wrap(key, value as ComponentType) : value,
    ]),
  );
}

/**
 * Loads every module once per mode. Each mode gets its own copy of the library, with
 * `@wideset/react` replaced for the files that import it by name (examples and fixtures);
 * the library's own files import each other by path, so their internals stay untouched.
 */
export async function loadInEveryMode(loaders: Record<string, () => Promise<unknown>>) {
  const loaded = {} as Record<Mode, Record<string, ComponentType>>;
  for (const mode of MODES) {
    vi.resetModules();
    if (mode === 'direct') vi.doUnmock('@wideset/react');
    else
      vi.doMock('@wideset/react', async (importActual) =>
        wrapLibrary(await importActual<Record<string, unknown>>(), mode),
      );
    const entries = await Promise.all(
      Object.entries(loaders).map(async ([path, load]) => [
        path,
        ((await load()) as Module).default,
      ]),
    );
    loaded[mode] = Object.fromEntries(entries);
  }
  vi.doUnmock('@wideset/react');
  vi.resetModules();
  return loaded;
}

const tidy = <T extends Element | DocumentFragment>(root: T) => {
  const node = normalizeSnapshotIds(root);
  for (const element of node.querySelectorAll('*')) {
    // React leaves style="" on content it hid while a lazy part loaded.
    if (element.getAttribute('style') === '') element.removeAttribute('style');
    // An attribute set from an effect lands last; only its value matters.
    const attributes = [...element.attributes].sort((a, b) => a.name.localeCompare(b.name));
    for (const { name } of attributes) element.removeAttribute(name);
    for (const { name, value } of attributes) element.setAttribute(name, value);
  }
  return node;
};
const lines = (html: string) => html.replace(/></g, '>\n<');

/** The page in the browser, after effects: portals included, generated ids numbered. */
export async function renderToMarkup(Example: ComponentType) {
  await act(async () => {
    render(
      <Suspense fallback={null}>
        <Example />
      </Suspense>,
    );
  });
  const markup = lines(tidy(document.body).innerHTML);
  cleanup();
  return markup;
}

/** The HTML a server sends: lazy parts resolved, no effects run. */
export async function prerenderToMarkup(Example: ComponentType) {
  const { prelude } = await prerender(
    <Suspense fallback={null}>
      <Example />
    </Suspense>,
  );
  const template = document.createElement('template');
  template.innerHTML = (await new Response(prelude).text()).replace(/<!--[^>]*-->/g, '');
  const container = document.createElement('div');
  container.append(tidy(template.content));
  return lines(container.innerHTML);
}
