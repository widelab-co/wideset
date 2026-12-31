import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentType } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SegmentedControl } from '../components/segmented-control/SegmentedControl';
import { Tabs } from '../components/tabs/Tabs';

const examples = Object.entries(
  import.meta.glob<{ default: ComponentType }>('../components/*/examples/*/*.tsx', { eager: true }),
).map(([path, { default: Example }]) => ({ page: path.split('/')[4], Example }));

// Keep: Radix's own Slider thumb creates a ResizeObserver without checking that it exists.
const PAGES_RADIX_BREAKS = ['slider'];

const throws = (Example: ComponentType) => {
  try {
    render(<Example />);
    return false;
  } catch {
    return true;
  } finally {
    cleanup();
  }
};

const placeAt = (element: HTMLElement, offsetLeft: number, offsetWidth: number) =>
  Object.defineProperties(element, {
    offsetLeft: { value: offsetLeft },
    offsetWidth: { value: offsetWidth },
  });

describe('without ResizeObserver', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders every example, except those Radix itself breaks', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = examples.filter(({ Example }) => throws(Example)).map(({ page }) => page);
    expect([...new Set(broken)]).toEqual(PAGES_RADIX_BREAKS);
  });

  it('moves the Tabs indicator to the tab that is clicked', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="overview">
        <Tabs.List>
          <Tabs.Item value="overview">Overview</Tabs.Item>
          <Tabs.Item value="activity">Activity</Tabs.Item>
        </Tabs.List>
      </Tabs>,
    );
    const activity = placeAt(screen.getByRole('tab', { name: 'Activity' }), 100, 120);
    const indicator = screen.getByRole('tablist').querySelector(':scope > span[aria-hidden]');

    await user.click(activity);
    await waitFor(() =>
      expect(indicator).toHaveStyle({ transform: 'translateX(100px)', width: '120px' }),
    );
  });

  it('moves the SegmentedControl pill to the item that is clicked', async () => {
    const user = userEvent.setup();
    render(
      <SegmentedControl aria-label="View" defaultValue="list">
        <SegmentedControl.Item value="list">List</SegmentedControl.Item>
        <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
      </SegmentedControl>,
    );
    const grid = placeAt(screen.getByRole('radio', { name: 'Grid' }), 100, 120);
    const pill = screen.getByRole('radiogroup').querySelector(':scope > span[aria-hidden]');

    await user.click(grid);
    await waitFor(() =>
      expect(pill).toHaveStyle({ transform: 'translate(100px, 0px)', width: '120px' }),
    );
  });
});
