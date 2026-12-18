import * as SidepanelPrimitive from '@radix-ui/react-dialog';
import type * as React from 'react';

import type { SidepanelCloseProps, SidepanelProps, SidepanelTriggerProps } from './Sidepanel.types';
import { SidepanelActions } from './SidepanelActions';
import { SidepanelContent } from './SidepanelContent';
import { SidepanelDescription } from './SidepanelDescription';
import { SidepanelFooter } from './SidepanelFooter';
import { SidepanelHeader } from './SidepanelHeader';
import { SidepanelPanel } from './SidepanelPanel';
import { SidepanelTitle } from './SidepanelTitle';

const Sidepanel = ((props: SidepanelProps) => (
  <SidepanelPrimitive.Root {...props} />
)) as React.FC<SidepanelProps> & {
  Close: typeof SidepanelClose;
  Panel: typeof SidepanelPanel;
  Description: typeof SidepanelDescription;
  Footer: typeof SidepanelFooter;
  Content: typeof SidepanelContent;
  Header: typeof SidepanelHeader;
  Title: typeof SidepanelTitle;
  Actions: typeof SidepanelActions;
  Trigger: typeof SidepanelTrigger;
};

Sidepanel.displayName = 'Sidepanel';
export const SidepanelClose = ({ ref, ...props }: SidepanelCloseProps) => (
  <SidepanelPrimitive.Close ref={ref} data-slot="sidepanel-close" {...props} />
);
SidepanelClose.displayName = 'Sidepanel.Close';
Sidepanel.Close = SidepanelClose;
Sidepanel.Panel = SidepanelPanel;
Sidepanel.Description = SidepanelDescription;
Sidepanel.Footer = SidepanelFooter;
Sidepanel.Content = SidepanelContent;
Sidepanel.Header = SidepanelHeader;
Sidepanel.Title = SidepanelTitle;
Sidepanel.Actions = SidepanelActions;
export const SidepanelTrigger = ({ ref, ...props }: SidepanelTriggerProps) => (
  <SidepanelPrimitive.Trigger ref={ref} data-slot="sidepanel-trigger" {...props} />
);
SidepanelTrigger.displayName = 'Sidepanel.Trigger';
Sidepanel.Trigger = SidepanelTrigger;

export { Sidepanel };
