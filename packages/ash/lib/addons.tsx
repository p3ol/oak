import type { ComponentsGroupObject, FieldContent } from '@oakjs/core';
import {
  type ComboboxValue,
  type FieldValueMeta,
  Combobox,
  ColorField,
  DatePicker,
  Select,
  Switch,
  classNames,
} from '@junipero/react';
import * as coreAddons from '@oakjs/core/addons';
import * as renderers from '@oakjs/react-renderer';

import type {
  AshAddonObject,
  AshComponentObject,
  AshFieldObject,
  BaseAddonOptions,
  CommonFieldProps,
} from './types';
import {
  type ImageFieldProps,
  type SyncedTextFieldProps,
  ImageField,
  SyncedTextField,
} from './fields';
import Text from './Text';

export declare interface FieldRenderProps<T = any> extends CommonFieldProps {
  id?: string;
  name?: string;
  value?: T;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  className?: string;
  onChange?(field: FieldContent<T>): void;
  [key: string]: any;
}

const toFieldContent = <T, >(
  onChange?: (field: FieldContent<T>) => void,
) => (value: T, meta: FieldValueMeta) => onChange?.({ value, ...meta });

export const textField = (props?: AshFieldObject): AshFieldObject => ({
  ...coreAddons.textField(),
  render: ({
    fieldOptions = {},
    ...fieldProps
  }: SyncedTextFieldProps & CommonFieldProps) => (
    <SyncedTextField
      { ...fieldProps }
      collaborators={fieldOptions.collaborators}
      onSelectionChange={fieldOptions.onSelectionChange}
      { ...fieldOptions.setting?.placeholder && {
        placeholder: fieldOptions.t?.(fieldOptions.setting.placeholder),
      } }
      type={fieldOptions.setting?.valueType || 'text'}
    />
  ),
  ...props,
});

export const textareaField = (props?: AshFieldObject): AshFieldObject => ({
  ...coreAddons.textareaField(),
  render: ({
    fieldOptions = {},
    ...fieldProps
  }: SyncedTextFieldProps & CommonFieldProps) => (
    <SyncedTextField
      { ...fieldProps }
      collaborators={fieldOptions.collaborators}
      onSelectionChange={fieldOptions.onSelectionChange}
      tag="textarea"
      rows={fieldProps.rows || 4}
      { ...fieldOptions.setting?.placeholder && {
        placeholder: fieldOptions.t?.(fieldOptions.setting.placeholder),
      } }
    />
  ),
  ...props,
});

const getOptionTitle = (
  option: any,
  fieldOptions: CommonFieldProps['fieldOptions'],
) => fieldOptions.setting?.parseTitle?.(option) ??
  (option?.title ? fieldOptions.t?.(option.title) : String(option));

const getOptionValue = (
  option: any,
  fieldOptions: CommonFieldProps['fieldOptions'],
) => fieldOptions.setting?.parseValue?.(option) ?? option?.value ?? option;

export const selectField = (props?: AshFieldObject): AshFieldObject => ({
  ...coreAddons.selectField(),
  render: ({
    fieldOptions = {},
    value,
    placeholder,
    className,
    onChange,
    ...fieldProps
  }: FieldRenderProps) => {
    const options: any[] = fieldOptions.setting?.options || [];
    const selected = options
      .findIndex(o => getOptionValue(o, fieldOptions) === value);

    return (
      <Select.Root
        { ...fieldProps }
        value={selected >= 0 ? String(selected) : ''}
        onValueChange={(index, meta) => onChange?.({
          value: getOptionValue(options[Number(index)], fieldOptions),
          ...meta,
        })}
      >
        <Select.Trigger className={classNames('w-full', className)}>
          <Select.Value
            placeholder={fieldOptions.setting?.placeholder
              ? fieldOptions.t?.(fieldOptions.setting.placeholder)
              : placeholder}
          />
        </Select.Trigger>
        <Select.Content container={fieldOptions.floatingsRef?.current}>
          { options.map((option, i) => (
            <Select.Item key={i} value={String(i)}>
              { getOptionTitle(option, fieldOptions) }
            </Select.Item>
          )) }
        </Select.Content>
      </Select.Root>
    );
  },
  ...props,
});

export const tagsField = (props?: AshFieldObject): AshFieldObject => ({
  ...coreAddons.tagsField(),
  render: ({
    fieldOptions = {},
    value,
    onChange,
    ...fieldProps
  }: FieldRenderProps<ComboboxValue[]>) => (
    <Combobox.Root
      multiple={true}
      allowArbitraryItems={true}
      noOptionsEnabled={false}
      clearable={true}
      { ...fieldProps }
      value={value || []}
      options={fieldOptions.setting?.options}
      { ...fieldOptions.setting?.placeholder && {
        placeholder: fieldOptions.t?.(fieldOptions.setting.placeholder),
      } }
      parseTitle={o => getOptionTitle(o, fieldOptions)}
      parseValue={o => getOptionValue(o, fieldOptions)}
      container={fieldOptions.floatingsRef?.current}
      onValueChange={toFieldContent(onChange)}
    />
  ),
  ...props,
});

export const colorField = (props?: AshFieldObject): AshFieldObject => ({
  ...coreAddons.colorField(),
  render: ({
    fieldOptions = {},
    value,
    onChange,
    ...fieldProps
  }: FieldRenderProps<string>) => (
    <ColorField
      { ...fieldProps }
      value={value || ''}
      { ...fieldOptions.setting?.placeholder && {
        placeholder: fieldOptions.t?.(fieldOptions.setting.placeholder),
      } }
      container={fieldOptions.floatingsRef?.current}
      onValueChange={toFieldContent(onChange)}
    />
  ),
  ...props,
});

export const imageField = (props?: AshFieldObject): AshFieldObject => ({
  ...coreAddons.imageField(),
  render: ({
    fieldOptions = {},
    ...fieldProps
  }: ImageFieldProps & CommonFieldProps) => (
    <ImageField
      { ...fieldProps }
      className={classNames(
        fieldProps?.className,
        (fieldOptions.setting?.props as any)?.className
      )}
      setting={fieldOptions.setting}
      element={fieldOptions.element}
    />
  ),
  ...props,
});

export const dateField = (props?: AshFieldObject): AshFieldObject => ({
  ...coreAddons.dateField(),
  render: ({
    fieldOptions = {},
    value,
    onChange,
    ...fieldProps
  }: FieldRenderProps<Date | string>) => (
    <DatePicker
      { ...fieldProps }
      { ...fieldOptions.setting?.placeholder && {
        placeholder: fieldOptions.t?.(fieldOptions.setting.placeholder),
      } }
      container={fieldOptions.floatingsRef?.current}
      value={typeof value === 'string' ? new Date(value) : value ?? null}
      onValueChange={toFieldContent(onChange)}
    />
  ),
  ...props,
});

export const toggleField = (props?: AshFieldObject): AshFieldObject => ({
  ...coreAddons.toggleField(),
  render: ({
    fieldOptions = {},
    value,
    onChange,
    ...fieldProps
  }: FieldRenderProps<boolean>) => (
    <Switch
      { ...fieldProps }
      checked={!!value}
      onCheckedChange={(checked, meta) => onChange?.({
        value: checked,
        checked,
        ...meta,
      })}
    >
      <Text>
        { value
          ? fieldOptions.setting?.checkedLabel
          : fieldOptions.setting?.uncheckedLabel }
      </Text>
    </Switch>
  ),
  ...props,
});

const withRenderer = (
  core: ReturnType<typeof coreAddons.rowComponent>,
  render: AshComponentObject['render'],
  props?: AshComponentObject,
): AshComponentObject => ({
  ...core,
  options: [],
  render,
  ...props,
} satisfies AshComponentObject);

export const rowComponent = (props?: AshComponentObject) =>
  withRenderer(coreAddons.rowComponent(), renderers.Row, props);

export const colComponent = (props?: AshComponentObject) =>
  withRenderer(coreAddons.colComponent(), renderers.Col, {
    icon: 'col',
    ...props,
  } satisfies AshComponentObject);

export const emptySpaceComponent = (props?: AshComponentObject) =>
  withRenderer(coreAddons.emptySpaceComponent(), renderers.EmptySpace, props);

export const titleComponent = (props?: AshComponentObject) =>
  withRenderer(coreAddons.titleComponent(), renderers.Title, props);

export const textComponent = (props?: AshComponentObject) =>
  withRenderer(coreAddons.textComponent(), renderers.Text, props);

export const imageComponent = (props?: AshComponentObject) =>
  withRenderer(coreAddons.imageComponent(), renderers.Image, props);

export const buttonComponent = (props?: AshComponentObject) =>
  withRenderer(coreAddons.buttonComponent(), renderers.Button, props);

export const foldableComponent = (props?: AshComponentObject) =>
  withRenderer(coreAddons.foldableComponent(), renderers.Foldable, props);

export const clickableComponent = (props?: AshComponentObject) =>
  withRenderer(coreAddons.clickableComponent(), renderers.Clickable, props);

export const baseFields = (): AshFieldObject[] => [
  textField(),
  textareaField(),
  selectField(),
  tagsField(),
  colorField(),
  imageField(),
  dateField(),
  toggleField(),
];

export const baseComponents = (): AshComponentObject[] => [
  rowComponent(),
  colComponent(),
  emptySpaceComponent(),
  titleComponent(),
  textComponent(),
  imageComponent(),
  buttonComponent(),
  foldableComponent(),
  clickableComponent(),
];

export const coreComponentsGroup = (): ComponentsGroupObject => ({
  ...coreAddons.coreComponentsGroup(),
  components: baseComponents() as any[],
});

export const baseAddon = (opts: BaseAddonOptions = {}): AshAddonObject => ({
  ...coreAddons.baseAddon(opts),
  components: [coreComponentsGroup()],
  fields: baseFields(),
  overrides: [],
});
