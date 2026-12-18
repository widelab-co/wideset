import React, { createContext, useContext } from 'react';
import { describe, expect, it } from 'vitest';

import { serverAndHydrated } from './helpers/server-components';

const Branching = () => <p>{typeof window === 'undefined' ? 'server' : 'client'}</p>;

describe('serverAndHydrated reports', () => {
  it('nothing for a component that renders the same on both sides', async () => {
    const Same = () => <p title="same">Same</p>;
    const { recovered, logged } = await serverAndHydrated(Same);
    expect({ recovered, logged }).toEqual({ recovered: [], logged: [] });
  });

  it('an attribute that differs after hydration', async () => {
    let renders = 0;
    const Counter = () => <p title={String(++renders)}>Same</p>;
    const { logged } = await serverAndHydrated(Counter);
    expect(logged).toEqual([
      expect.stringMatching(/attributes of the server rendered HTML didn't match/),
    ]);
  });

  it('text that differs after hydration', async () => {
    const { recovered } = await serverAndHydrated(Branching);
    expect(recovered).not.toEqual([]);
  });

  it('a warning printed during the server render', async () => {
    const Warning = () => {
      if (typeof window === 'undefined') console.warn('rendered on the server');
      return <p>Same</p>;
    };
    const { logged } = await serverAndHydrated(Warning);
    expect(logged).toEqual(['warn: rendered on the server']);
  });
});

describe('serverAndHydrated browser globals', () => {
  it('leaves them out of the server render', async () => {
    const { server } = await serverAndHydrated(Branching);
    expect(server).toContain('server');
  });

  it('restores them for hydration', async () => {
    const { hydrated } = await serverAndHydrated(Branching);
    expect(hydrated).toContain('client');
  });
});

describe('serverAndHydrated context', () => {
  it('hydrates with default values, whatever the server rendered last', async () => {
    const Level = createContext(1);
    const Reader = () => <p aria-level={useContext(Level)}>Level</p>;
    const Later = React.lazy(async () => ({ default: Reader }));
    const Nested = () => (
      <>
        <Reader />
        <Level.Provider value={2}>
          <Later />
        </Level.Provider>
      </>
    );
    const { logged } = await serverAndHydrated(Nested);
    expect(logged).toEqual([]);
  });
});
