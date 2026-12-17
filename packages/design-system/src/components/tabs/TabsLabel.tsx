import type { TabsLabelProps } from './Tabs.types';

const TabsLabel = ({ ref, children, ...props }: TabsLabelProps) => (
  <span ref={ref} data-slot="tabs-label" {...props}>
    {children}
  </span>
);

TabsLabel.displayName = 'Tabs.Label';

export { TabsLabel };
