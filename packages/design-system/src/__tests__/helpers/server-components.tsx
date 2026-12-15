import { format } from 'node:util';

import { act } from '@testing-library/react';
import React, { type ComponentType, Suspense } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { prerender } from 'react-dom/static';
import { vi } from 'vitest';

import { normalizeSnapshotIds } from './stable-id-serializer';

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
    // Keep: React leaves style="" on content it hid while a lazy part loaded.
    if (element.getAttribute('style') === '') element.removeAttribute('style');
    // Keep: React DOM appends an attribute set from an effect; only its value matters.
    const attributes = [...element.attributes].sort((a, b) => a.name.localeCompare(b.name));
    for (const { name } of attributes) element.removeAttribute(name);
    for (const { name, value } of attributes) element.setAttribute(name, value);
  }
  return node;
};
const lines = (html: string) => html.replace(/></g, '>\n<');

const BROWSER_GLOBALS = ['window', 'document', 'navigator'] as const;

async function withoutBrowserGlobals<T>(run: () => Promise<T>) {
  const saved = BROWSER_GLOBALS.map(
    (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
  );
  // Keep: jsdom defines browser globals, so the server render would take browser branches.
  for (const name of BROWSER_GLOBALS)
    Object.defineProperty(globalThis, name, { value: undefined, configurable: true });
  try {
    return await run();
  } finally {
    for (const [name, descriptor] of saved)
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
  }
}

const resetServerContexts = () => prerender(<></>);

const SAME_PROCESS_WARNING = /^Detected multiple renderers concurrently rendering the same context/;

function captureConsole() {
  const logged: string[] = [];
  const spies = (['error', 'warn'] as const).map((level) =>
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      const message = format(...args);
      // Keep: React prints it on every hydration here, as the server rendered in the same process.
      if (!SAME_PROCESS_WARNING.test(message)) logged.push(`${level}: ${message}`);
    }),
  );
  return { logged, restore: () => spies.forEach((spy) => spy.mockRestore()) };
}

/**
 * Renders an example to HTML with no browser globals, as a server would, hydrates that HTML in
 * jsdom and returns both markups with every recoverable error, console error and warning on the way.
 */
export async function serverAndHydrated(Example: ComponentType) {
  const app = (
    <Suspense fallback={null}>
      <Example />
    </Suspense>
  );
  const output = captureConsole();
  try {
    return { ...(await renderThenHydrate(app)), logged: output.logged };
  } finally {
    output.restore();
  }
}

async function renderThenHydrate(app: React.ReactElement) {
  const html = await withoutBrowserGlobals(async () => {
    try {
      const { prelude } = await prerender(app);
      return await new Response(prelude).text();
    } finally {
      // Keep: React DOM server leaves the last provider's value set, and hydration would read it.
      await resetServerContexts();
    }
  });

  const template = document.createElement('template');
  template.innerHTML = html.replace(/<!--[^>]*-->/g, '');
  const server = document.createElement('div');
  server.append(tidy(template.content));

  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.append(container);
  const recovered: unknown[] = [];
  let root: Root | undefined;
  try {
    await act(async () => {
      root = hydrateRoot(container, app, { onRecoverableError: (error) => recovered.push(error) });
    });
    const hydrated = tidy(document.body.cloneNode(true) as HTMLElement);
    return {
      server: lines(server.innerHTML),
      hydrated: lines(hydrated.innerHTML),
      recovered,
    };
  } finally {
    try {
      act(() => root?.unmount());
    } finally {
      document.body.innerHTML = '';
    }
  }
}
