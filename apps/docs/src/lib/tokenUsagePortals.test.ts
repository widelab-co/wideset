import { DropdownMenu, MultiSelect, Select } from '@wideset/react';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import ComboBoxStage from '../../../../packages/design-system/src/components/combo-box/examples/combo-box/default';
import DropdownMenuStage from '../../../../packages/design-system/src/components/dropdown/examples/dropdown-menu/default';
import ModalStage from '../../../../packages/design-system/src/components/modal/examples/modal/default';
import PopupStage from '../../../../packages/design-system/src/components/popup/examples/popup/default';
import SidepanelStage from '../../../../packages/design-system/src/components/sidepanel/examples/sidepanel/default';
import StatusModalStage from '../../../../packages/design-system/src/components/status-modal/examples/status-modal/default';
import TooltipStage from '../../../../packages/design-system/src/components/tooltip/examples/tooltip/default';
import { resolveUtility, type TokenClassData } from '../../scripts/token-classes.mjs';
import tokenClassData from '../generated/token-classes.json';
import { segments } from './tokenClasses';
import type { tokenUsage } from './tokenUsage';

const options = [{ label: 'Poland', value: 'poland' }];

/** Opens a stage whose root does not take `defaultOpen`: a click on its trigger. */
const clickTrigger = (container: HTMLElement) => {
  const trigger = container.querySelector<HTMLElement>('[data-slot$="-trigger"], button');
  if (!trigger) throw new Error('The stage has no trigger to open it');
  trigger.click();
};

const dropdownWithSubmenu = () =>
  createElement(
    DropdownMenu,
    { open: true, modal: false },
    createElement(DropdownMenu.Trigger, null, 'File options'),
    createElement(
      DropdownMenu.Content,
      null,
      createElement(
        DropdownMenu.Sub,
        { open: true },
        createElement(DropdownMenu.SubTrigger, null, 'Sort by'),
        createElement(
          DropdownMenu.SubContent,
          null,
          createElement(
            DropdownMenu.RadioGroup,
            { value: 'name' },
            createElement(DropdownMenu.RadioItem, { value: 'name' }, 'Name'),
          ),
        ),
      ),
    ),
  );

type PortalCase = {
  id: string;
  slot: string;
  part: string;
  partDefaults: Record<string, unknown>;
  menu: () => ReturnType<typeof createElement>;
  /** Opens the stage after the first render, when `defaultOpen` cannot. */
  open?: (container: HTMLElement) => void;
};

/**
 * The other entries of PORTALLED, read from each component's playground stage opened. Toast is
 * left out: its container exists only while a toast is on screen.
 */
const portalledStages: PortalCase[] = [
  {
    id: 'combo-box',
    slot: 'combo-box-content',
    part: 'ComboBoxContent',
    partDefaults: {},
    menu: () => createElement(ComboBoxStage),
    open: clickTrigger,
  },
  {
    id: 'dropdown-menu',
    slot: 'dropdown-menu-content',
    part: 'DropdownMenuContent',
    partDefaults: {},
    menu: () => createElement(DropdownMenuStage, { defaultOpen: true }),
  },
  {
    id: 'dropdown-menu',
    slot: 'dropdown-menu-sub-content',
    part: 'DropdownMenuSubContent',
    partDefaults: {},
    menu: dropdownWithSubmenu,
  },
  {
    id: 'dropdown-menu',
    slot: 'dropdown-menu-sub-trigger',
    part: 'DropdownMenuSubTrigger',
    partDefaults: {},
    menu: dropdownWithSubmenu,
  },
  {
    id: 'dropdown-menu',
    slot: 'dropdown-menu-radio-item',
    part: 'DropdownMenuRadioItem',
    partDefaults: {},
    menu: dropdownWithSubmenu,
  },
  ...(['modal-overlay', 'modal-content'] as const).map((slot) => ({
    id: 'modal',
    slot,
    part: slot === 'modal-overlay' ? 'ModalOverlay' : 'ModalContent',
    partDefaults: {},
    menu: () => createElement(ModalStage),
    open: clickTrigger,
  })),
  {
    id: 'popup',
    slot: 'popup-container',
    part: 'PopupContainer',
    partDefaults: {},
    menu: () => createElement(PopupStage),
    open: clickTrigger,
  },
  {
    id: 'sidepanel',
    slot: 'sidepanel-panel',
    part: 'SidepanelPanel',
    partDefaults: {},
    menu: () => createElement(SidepanelStage, { defaultOpen: true }),
  },
  ...(['status-modal-overlay', 'status-modal-content'] as const).map((slot) => ({
    id: 'status-modal',
    slot,
    part: slot === 'status-modal-overlay' ? 'StatusModalOverlay' : 'StatusModalContent',
    partDefaults: {},
    menu: () => createElement(StatusModalStage, { defaultOpen: true }),
  })),
  ...(['tooltip-content', 'tooltip-arrow'] as const).map((slot) => ({
    id: 'tooltip',
    slot,
    part: slot === 'tooltip-content' ? 'TooltipContent' : 'TooltipArrow',
    partDefaults: {},
    menu: () => createElement(TooltipStage, { defaultOpen: true }),
  })),
];

describe('token usage of portalled parts', () => {
  let components: ReturnType<typeof tokenUsage>['components'];

  beforeAll(async () => {
    // Load all playgrounds, as the server does when it builds the graph.
    vi.stubEnv('SSR', true);
    try {
      components = (await import('./tokenUsage')).tokenUsage().components;
    } finally {
      vi.unstubAllEnvs();
    }
  }, 120_000);

  const scrollIntoView = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView');
  beforeEach(() => {
    // Radix Select focuses and scrolls the selected option when it opens.
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value: vi.fn(),
    });
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (scrollIntoView) Object.defineProperty(Element.prototype, 'scrollIntoView', scrollIntoView);
    else Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  it.each([
    {
      id: 'select',
      slot: 'select-content',
      part: 'SelectContent',
      // SelectContent defaults to popper. Position is a part prop, separate from the playground.
      partDefaults: { position: 'popper' },
      menu: () => createElement(Select, { options, defaultOpen: true }),
    },
    {
      id: 'select',
      slot: 'select-content',
      part: 'SelectContent',
      partDefaults: { position: 'item-aligned' },
      menu: () =>
        createElement(
          Select,
          { defaultOpen: true, defaultValue: 'poland' },
          createElement(Select.Trigger, null, createElement(Select.Value)),
          createElement(
            Select.Content,
            { position: 'item-aligned' },
            createElement(Select.Option, { value: 'poland' }, 'Poland'),
          ),
        ),
    },
    {
      id: 'multi-select',
      slot: 'multi-select-content',
      part: 'MultiSelectContent',
      partDefaults: { hasSearch: true },
      menu: () => createElement(MultiSelect, { options, defaultOpen: true, hasSearch: true }),
    },
    {
      id: 'multi-select',
      slot: 'multi-select-content',
      part: 'MultiSelectContent',
      partDefaults: {},
      menu: () => createElement(MultiSelect, { options, defaultOpen: true }),
    },
    ...portalledStages,
  ] as PortalCase[])(
    'matches $slot with part props $partDefaults',
    async ({ id, slot, part, partDefaults, menu, open }) => {
      const { defaults, uses } = components[id];
      const activeValues = new Map([...Object.entries(defaults), ...Object.entries(partDefaults)]);
      const expected = new Set(
        uses
          .filter(
            (use) =>
              use.part === part &&
              !use.nested &&
              use.when.some((values) =>
                Object.entries(values).every(([key, value]) => activeValues.get(key) === value),
              ),
          )
          .map((use) => use.className),
      );

      const container = document.createElement('div');
      document.body.append(container);
      const root = createRoot(container);
      try {
        await act(async () => root.render(menu()));
        if (open) await act(async () => open(container));
        const content = document.body.querySelector(`[data-slot="${slot}"]`);
        if (!content) throw new Error(`Could not find the portalled ${slot}`);
        expect(container.contains(content)).toBe(false);
        const actual = new Set(
          Array.from(content.classList).filter((className) => {
            const utility = segments(className).at(-1)!;
            return resolveUtility(tokenClassData as TokenClassData, utility)?.length;
          }),
        );
        const hint =
          `${part}: compare the rendered slot with PORTALLED in apps/docs/src/lib/tokenUsagePortals.ts. ` +
          'If the component change is intentional, update the variant sources or arguments in that map. ' +
          'If the classes should have stayed the same, fix the component.';
        expect(expected.size, hint).toBeGreaterThan(0);
        expect(actual, hint).toEqual(expected);
      } finally {
        await act(async () => root.unmount());
        container.remove();
      }
    },
  );
});
