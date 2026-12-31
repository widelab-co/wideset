import { useComposedRefs } from '@radix-ui/react-compose-refs';
import * as RadixTabs from '@radix-ui/react-tabs';
import { cn } from 'src/lib/utils';

import { useTabsContext } from './Tabs.context';
import { useTabsIndicator } from './Tabs.hooks';
import type { TabsListProps } from './Tabs.types';
import { tabsIndicatorVariants, tabsListVariants } from './Tabs.variants';

const TabsList = ({ ref, className, children, ...props }: TabsListProps) => {
  const { size, type, divider, motion } = useTabsContext();
  const travels = type !== 'pills';
  const { listRef, indicatorRef, rendersIndicator } = useTabsIndicator(travels);
  const composedRef = useComposedRefs(ref, listRef);

  return (
    <RadixTabs.List
      ref={composedRef}
      className={cn(tabsListVariants({ size, type, divider }), className)}
      data-slot="tabs-list"
      {...props}
    >
      {children}
      {rendersIndicator && (
        <span
          ref={indicatorRef}
          aria-hidden
          className={tabsIndicatorVariants({ type, animate: motion })}
        />
      )}
    </RadixTabs.List>
  );
};

TabsList.displayName = 'Tabs.List';

export { TabsList };
