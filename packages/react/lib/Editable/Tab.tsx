import {
  type Key,
  type RefObject,
  type ComponentPropsWithoutRef,
  useMemo,
} from 'react';
import type {
  FieldContent,
  ComponentObject,
  ComponentSettingsTabObject,
  ComponentSettingsFieldObject,
  ElementObject,
  ComponentOverride,
  SettingOverride,
  FieldOverride,
  FieldObject,
  FieldOverrideObject,
} from '@oakjs/core';
import { cloneDeep, classNames, Tabs } from '@junipero/react';

import type { EditableRef } from './index';
import Setting from './Setting';
import SettingsGroup from './SettingsGroup';
import { useBuilder } from '../hooks';
import Text from '../Text';

export interface TabProps extends ComponentPropsWithoutRef<'div'> {
  tab: ComponentSettingsTabObject | ComponentSettingsFieldObject;
  component: ComponentObject;
  element: ElementObject;
  subtabs?: (ComponentSettingsTabObject | ComponentSettingsFieldObject)[];
  overrides?: ComponentOverride | SettingOverride | FieldOverride;
  editableRef?: RefObject<EditableRef>;
  onSettingChange?(name: string, field: FieldContent): void;
  onSettingCustomChange?(
    name: string,
    renderer: FieldOverride | FieldObject | FieldOverrideObject,
    field: FieldContent
  ): void;
  onUpdate?(elmt: ElementObject): void;
}

const Tab = ({
  tab,
  component,
  element,
  subtabs,
  overrides,
  editableRef,
  className,
  onUpdate,
  onSettingChange,
  onSettingCustomChange,
  ...rest
}: TabProps) => {
  const { builder, editableType } = useBuilder();
  const componentOverride = useMemo(() => (
    builder.getOverride('component', element.type) as ComponentOverride
  ), [element.type, builder]);

  const getFieldPriority = (field: ComponentSettingsFieldObject) => {
    const fieldOverride = {
      ...builder.getOverride('setting', element.type, { setting: field }),
      ...builder.getOverride('component', element.type, {
        output: 'field', setting: field,
      }),
    };

    return Number.isSafeInteger(fieldOverride?.priority)
      ? fieldOverride.priority
      : field.priority || 0;
  };

  return (
    <div
      { ...rest }
      className={classNames(
        'fields py-2 flex flex-col gap-4',
        {
          'max-h-[500px] overflow-y-auto': editableType !== 'modal',
          'pt-px': subtabs?.length > 0,
        },
        className,
      )}
    >
      { (component.settings?.fields || [])
        // Append fields that are only defined inside the component override
        .concat(componentOverride?.fields?.filter(f =>
          !component.settings?.fields?.find(s =>
            s.type !== 'tab' && (
              (s as ComponentSettingsFieldObject).key === f.key ||
              [].concat((s as ComponentSettingsFieldObject).key)
                .some(k => [].concat(f.key).includes(k)))
          )
        ) || [])
        .filter((field: ComponentSettingsFieldObject) =>
          (tab.id === 'general' && !field.tab) ||
          field.tab === tab.id
        )
        .concat(tab.fields)
        .sort((
          a: ComponentSettingsFieldObject,
          b: ComponentSettingsFieldObject
        ) => getFieldPriority(b) - getFieldPriority(a))
        .map((setting: ComponentSettingsFieldObject) =>
          setting.type === 'group' ? (
            <SettingsGroup
              key={setting.key as Key}
              setting={setting}
              component={component}
              element={element}
              editableRef={editableRef}
              onSettingChange={onSettingChange}
              onSettingCustomChange={onSettingCustomChange}
              onUpdate={onUpdate}
            />
          ) : (
            <Setting
              key={setting.key as Key}
              setting={setting}
              component={component}
              element={element}
              editableRef={editableRef}
              onSettingChange={onSettingChange}
              onSettingCustomChange={onSettingCustomChange}
            />
          )
        ) }
      { subtabs && (
        <Tabs.Root
          className={classNames(
            '[&>[data-slot=tabs-list]]:px-5',
            '[&>[data-slot=tabs-list]]:overflow-x-auto',
            '[&>[data-slot=tabs-list]]:overflow-y-hidden',
          )}
          tabs={subtabs.map(subtab => ({
            title: <Text>{subtab.title}</Text>,
            content: (
              <Tab
                key={subtab.id}
                tab={subtab}
                component={component}
                element={element}
                overrides={overrides}
                editableRef={editableRef}
                onUpdate={onUpdate}
                onSettingChange={onSettingChange}
                onSettingCustomChange={onSettingCustomChange}
              />
            ),
          }))}
        />
      )}
      { tab?.type === 'tab' &&
        (tab as ComponentSettingsTabObject).renderForm?.({
          element: cloneDeep(element),
          component,
          overrides,
          update: onUpdate,
        }) }
    </div>
  );
};

Tab.displayName = 'Tab';

export default Tab;
