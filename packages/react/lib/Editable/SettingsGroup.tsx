import type { SettingOverride } from '@oakjs/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { classNames } from '@junipero/react';

import type { SettingProps } from './Setting';
import { useBuilder } from '../hooks';
import Text from '../Text';
import Tab, { type TabProps } from './Tab';

const SettingsGroup = ({
  setting,
  component,
  element,
  editableRef,
  onSettingChange,
  onSettingCustomChange,
  onUpdate,
}: SettingProps & Pick<TabProps, 'onUpdate'>) => {
  const { editableType, builder } = useBuilder();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      toggleRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open]);

  const override = useMemo(() => (
    builder.getOverride('setting', element.type, { setting }) as SettingOverride
  ), [element, setting, builder]);

  const condition = override?.condition || setting.condition;

  if (
    condition &&
    !condition(element, { component, builder })
  ) {
    return null;
  }

  return (
    <div className="fields-group flex flex-col gap-4">
      <div
        ref={toggleRef}
        className={classNames(
          'fields-group-toggle flex items-center gap-2',
          'justify-between cursor-pointer py-2 px-[20px]',
          'sticky z-10',
          editableType === 'modal' ? 'top-0' : '-top-2',
          open
            ? 'open bg-primary text-primary-foreground'
            : 'bg-accent text-foreground',
        )}
        onClick={() => setOpen(!open)}
      >
        <Text>{ setting.label }</Text>
        { open
          ? <ChevronDown className="size-4" />
          : <ChevronRight className="size-4" /> }
      </div>
      { open && (
        <Tab
          className="max-h-none!"
          tab={setting}
          component={component}
          element={element}
          editableRef={editableRef}
          onSettingChange={onSettingChange}
          onSettingCustomChange={onSettingCustomChange}
          onUpdate={onUpdate}
        />
      ) }
    </div>
  );
};

export default SettingsGroup;
