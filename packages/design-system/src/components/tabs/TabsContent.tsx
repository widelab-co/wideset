import * as RadixTabs from '@radix-ui/react-tabs';

import type { TabsContentProps } from './Tabs.types';

const TabsContent = ({ ref, ...props }: TabsContentProps) => (
  <RadixTabs.Content ref={ref} data-slot="tabs-content" {...props} />
);

TabsContent.displayName = 'Tabs.Content';

export { TabsContent };
