import * as React from 'react';
import { prerender } from 'react-dom/static';
import { describe, expect, it } from 'vitest';

import {
  Sidebar,
  SidebarExpanded,
  SidebarItem,
  SidebarSection,
  Switch,
  SwitchDescription,
  SwitchLabel,
  TextInput,
  TextInputButton,
  TextInputInput,
  TextInputSuffix,
} from '../index';

type PartForm = <P extends object>(part: React.ComponentType<P>) => React.ComponentType<P>;

const direct: PartForm = (part) => part;

const wrapped: PartForm = <P extends object>(Part: React.ComponentType<P>) => {
  const Wrapper = (props: P) => <Part {...props} />;
  return Wrapper;
};

const asServerComponentLazyReference: PartForm = <P extends object>(part: React.ComponentType<P>) =>
  React.lazy(async () => ({ default: part })) as unknown as React.ComponentType<P>;

const forms: [string, PartForm][] = [
  ['used directly', direct],
  ['wrapped in a consumer component', wrapped],
  ['written in a Server Component', asServerComponentLazyReference],
];

const serverRender = async (node: React.ReactNode) => {
  const { prelude } = await prerender(node);
  const html = await new Response(prelude).text();
  const container = document.createElement('div');
  container.innerHTML = html;
  return container;
};

describe.each(forms)('a part %s', (_, form) => {
  it('Sidebar drops a section wrapped in Sidebar.Expanded while collapsed', async () => {
    const Expanded = form(SidebarExpanded);
    const container = await serverRender(
      <Sidebar collapsed>
        <Expanded>
          <SidebarSection>
            <SidebarItem href="#" label="Inbox" />
          </SidebarSection>
        </Expanded>
      </Sidebar>,
    );

    expect(container.querySelector('[data-slot="sidebar-section"]')).toBeNull();
  });

  it('Switch is described by its description', async () => {
    const Description = form(SwitchDescription);
    const container = await serverRender(
      <Switch>
        <SwitchLabel>Wi-Fi</SwitchLabel>
        <Description>Joins known networks automatically</Description>
      </Switch>,
    );

    const description = container.querySelector('[data-slot="switch-description"]');
    expect(description).not.toBeNull();
    expect(container.querySelector('[role="switch"]')).toHaveAttribute(
      'aria-describedby',
      description?.id,
    );
  });

  it('TextInput renders a text button as a direct child of its suffix, where the inset rule finds it', async () => {
    const Button = form(TextInputButton);
    const container = await serverRender(
      <TextInput size="sm">
        <TextInputInput aria-label="Search" />
        <TextInputSuffix>
          <Button>Search</Button>
        </TextInputSuffix>
      </TextInput>,
    );

    expect(
      container.querySelector('[data-slot="text-input-suffix"] > [data-slot="text-input-button"]'),
    ).not.toBeNull();
  });
});
