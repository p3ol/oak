import type { SettingOverride } from '@oakjs/core';
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { classNames } from '@junipero/react';
import { ChevronRight } from 'lucide-react';

import type { SettingProps } from './Setting';
import { useBuilder } from '../hooks';
import Text from '../Text';
import Tab, { type TabProps } from './Tab';

export declare interface SettingsGroupProps
  extends SettingProps, Pick<TabProps, 'onUpdate'> {
  /**
   * Whether the group's toggle is separated from the surrounding settings by
   * borders
   */
  bordered?: boolean;
  /**
   * Classes of the group's content (displayed when the group is open)
   */
  contentClassName?: string;
}

const SettingsGroup = ({
  bordered = true,
  contentClassName,
  setting,
  component,
  element,
  onSettingChange,
  onSettingCustomChange,
  onUpdate,
}: SettingsGroupProps) => {
  const { builder } = useBuilder();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const toggle = toggleRef.current;

    if (!open || !toggle) {
      return;
    }

    // Main tabs titles stick to the top of the scrolling sidebar (see
    // index.css): scroll the toggle below them instead of under them
    const titles = toggle
      .closest('.oak-ash-tabs:not(.oak-ash-subtabs)')
      ?.querySelector<HTMLElement>(':scope > [data-slot=tabs-list]');
    toggle.style.scrollMarginTop = `${titles?.offsetHeight || 0}px`;
    toggle.scrollIntoView({ behavior: 'smooth' });
  }, [open]);

  const override = useMemo(() => (
    builder.getOverride('setting', element.type, { setting }) as SettingOverride
  ), [element, setting, builder]);

  const condition = override?.condition || setting.condition;

  const toggle = useCallback(() => {
    setOpen(o => !o);
  }, []);

  const onToggleKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  }, [toggle]);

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
        role="button"
        tabIndex={0}
        aria-expanded={open}
        className={classNames(
          'fields-group-toggle flex items-center gap-2',
          'cursor-pointer py-2 px-4 select-none',
          'bg-background text-sm',
          'font-medium',
          { open, 'border-y border-border': bordered }
        )}
        onClick={toggle}
        onKeyDown={onToggleKeyDown}
      >
        <ChevronRight
          className={classNames(
            'size-3 flex-none text-muted-foreground transition-transform',
            'duration-100',
            { 'rotate-90': open },
          )}
        />
        <Text>{ setting.label }</Text>
      </div>
      { open && (
        <Tab
          className={classNames('max-h-none!', contentClassName)}
          tab={setting}
          component={component}
          element={element}
          onSettingChange={onSettingChange}
          onSettingCustomChange={onSettingCustomChange}
          onUpdate={onUpdate}
        />
      ) }
    </div>
  );
};

export default SettingsGroup;
