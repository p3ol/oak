import type {
  FieldContent,
  SettingOverride,
  ComponentObject,
  ComponentSettingsFieldObject,
  ElementObject,
  FieldObject,
  FieldOverride,
  FieldOverrideObject,
} from '@oakjs/core';
import {
  type ComponentPropsWithoutRef,
  type RefObject,
  useMemo,
} from 'react';
import { Info } from 'lucide-react';
import { Field as JuniperoField, Tooltip, classNames } from '@junipero/react';

import type { EditableRef } from './index';
import { useBuilder } from '../hooks';
import Text from '../Text';
import Field from './Field';

export interface SettingProps extends ComponentPropsWithoutRef<any> {
  setting: ComponentSettingsFieldObject;
  component: ComponentObject;
  element: ElementObject;
  editableRef?: RefObject<EditableRef>;
  onSettingChange?(name: string, field: FieldContent): void;
  onSettingCustomChange?(
    name: string,
    renderer: FieldOverride | FieldObject | FieldOverrideObject,
    field: FieldContent
  ): void;
}

const Setting = ({
  setting,
  component,
  element,
  editableRef,
  onSettingChange,
  onSettingCustomChange,
}: SettingProps) => {
  const { builder, floatingsRef } = useBuilder();

  const override = useMemo(() => (
    builder.getOverride('setting', element.type, { setting }) as SettingOverride
  ), [element, setting, builder]);

  const componentOverrides = useMemo<ComponentSettingsFieldObject>(() => (
    builder.getOverride('component', element.type, {
      output: 'field', setting,
    }) as ComponentSettingsFieldObject
  ), [element, setting, builder]);

  const hasSubfields = useMemo(() => (
    Array.isArray(override?.fields || setting.fields) &&
    (override?.fields || setting.fields).length > 0
  ), [setting, override]);

  const condition = override?.condition ||
    componentOverrides?.condition ||
    setting.condition;

  if (
    condition &&
    !condition(element, { component, builder })
  ) {
    return null;
  }

  return (
    <div className="field px-[20px]">
      <JuniperoField.Root>
        { (override?.label || setting.label) && (
          <JuniperoField.Label>
            <Text>{ (override?.label || setting.label) as string }</Text>
            { (override?.info || setting.info) && (
              <Tooltip.Simple
                container={floatingsRef?.current}
                text={
                  <Text>{ (override?.info || setting.info) as string }</Text>
                }
              >
                <Info className="size-4 text-muted-foreground" />
              </Tooltip.Simple>
            ) }
          </JuniperoField.Label>
        ) }
        { hasSubfields ? (
          <div
            className={classNames(
              'sub-fields flex gap-2',
            )}
          >
            { (override?.fields || setting.fields).map((f, n) => (
              <div className="field" key={n}>
                <JuniperoField.Root>
                  { f.label && (
                    <JuniperoField.Label className="field-label text-xs!">
                      <Text>{ f.label as string }</Text>
                      { f.info && (
                        <Tooltip.Simple
                          container={floatingsRef?.current}
                          text={
                            <Text>{ f.info as string }</Text>
                          }
                        >
                          <Info className="size-3.5 text-muted-foreground" />
                        </Tooltip.Simple>
                      ) }
                    </JuniperoField.Label>
                  ) }
                  <Field
                    setting={f}
                    editableRef={editableRef}
                    element={element}
                    component={component}
                    onChange={onSettingChange}
                    onCustomChange={onSettingCustomChange}
                  />
                </JuniperoField.Root>
              </div>
            )) }
          </div>
        ) : (
          <Field
            setting={setting}
            editableRef={editableRef}
            element={element}
            component={component}
            onChange={onSettingChange}
            onCustomChange={onSettingCustomChange}
          />
        ) }
        { (override?.description || setting.description) && (
          <JuniperoField.Description>
            <Text>{ override?.description || setting.description }</Text>
          </JuniperoField.Description>
        ) }
      </JuniperoField.Root>
    </div>
  );
};

Setting.displayName = 'Setting';

export default Setting;
