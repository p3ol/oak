import type { ReactNode } from 'react';
import { Tabs, classNames } from '@junipero/react';

export interface PropertiesTabsProps {
  tabs: { title: ReactNode; content: ReactNode }[];
  subtabs?: boolean;
  className?: string;
}

const PropertiesTabs = ({ tabs, subtabs, className }: PropertiesTabsProps) => (
  <Tabs.Root
    defaultValue="0"
    className={classNames(
      'oak-ash-tabs gap-0!',
      { 'oak-ash-subtabs': subtabs },
      className,
    )}
  >
    <Tabs.List
      className={classNames(
        'px-4 bg-background overflow-x-auto',
        '[scrollbar-width:none]',
        { 'sticky top-0 z-20': !subtabs },
      )}
    >
      { tabs.map((tab, i) => (
        <Tabs.Trigger key={i} value={String(i)}>
          { tab.title }
        </Tabs.Trigger>
      )) }
    </Tabs.List>
    { tabs.map((tab, i) => (
      <Tabs.Content key={i} value={String(i)}>
        { tab.content }
      </Tabs.Content>
    )) }
  </Tabs.Root>
);

PropertiesTabs.displayName = 'PropertiesTabs';

export default PropertiesTabs;
