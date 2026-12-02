import * as SidepanelPrimitive from '@radix-ui/react-dialog';

import type { SidepanelProps } from './Sidepanel.types';
import { SidepanelActions } from './SidepanelActions';
import { SidepanelClose } from './SidepanelClose';
import { SidepanelContent } from './SidepanelContent';
import { SidepanelDescription } from './SidepanelDescription';
import { SidepanelFooter } from './SidepanelFooter';
import { SidepanelHeader } from './SidepanelHeader';
import { SidepanelPanel } from './SidepanelPanel';
import { SidepanelTitle } from './SidepanelTitle';
import { SidepanelTrigger } from './SidepanelTrigger';

// Wrap the shared Radix root so Sidepanel and Modal keep separate compound APIs.
function Sidepanel(props: SidepanelProps) {
  return <SidepanelPrimitive.Root {...props} />;
}

Sidepanel.displayName = 'Sidepanel';
Sidepanel.Actions = SidepanelActions;
Sidepanel.Close = SidepanelClose;
Sidepanel.Content = SidepanelContent;
Sidepanel.Description = SidepanelDescription;
Sidepanel.Footer = SidepanelFooter;
Sidepanel.Header = SidepanelHeader;
Sidepanel.Panel = SidepanelPanel;
Sidepanel.Title = SidepanelTitle;
Sidepanel.Trigger = SidepanelTrigger;

export { Sidepanel, SidepanelClose, SidepanelTrigger };
