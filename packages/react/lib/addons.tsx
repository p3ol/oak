import type {
  ComponentsGroupObject,
  AddonObject,
  FieldContent,
} from '@oakjs/core';
import {
  type ComboboxValue,
  type FieldValueMeta,
  Combobox,
  ColorField,
  DatePicker,
  Select,
  Switch,
  TextArea,
  TextField,
  classNames,
} from '@junipero/react';
import * as coreAddons from '@oakjs/core/addons';

import type {
  BaseAddonOptions,
  CommonFieldProps,
  FieldRenderProps,
  ReactComponentObject,
  ReactFieldObject,
} from './types';
import { dragOption, backgroundColorOption, collapseOption } from './options';
import { type ImageFieldProps, ImageField } from './fields';
import {
  Button,
  Col,
  Clickable,
  EmptySpace,
  Foldable,
  Image,
  Row,
  Text as TextComponent,
  Title,
} from './components';
import Text from './Text';

const toFieldContent = <T, >(
  onChange?: (field: FieldContent<T>) => void,
) => (value: T, meta: FieldValueMeta) => onChange?.({ value, ...meta });

const getContainer = (fieldOptions: CommonFieldProps['fieldOptions']) =>
  fieldOptions.editableRef?.current?.innerRef?.current as HTMLDivElement;

const getOptionTitle = (
  option: any,
  fieldOptions: CommonFieldProps['fieldOptions'],
) => fieldOptions.setting?.parseTitle?.(option) ??
  (option?.title ? fieldOptions.t?.(option.title) : String(option));

const getOptionValue = (
  option: any,
  fieldOptions: CommonFieldProps['fieldOptions'],
) => fieldOptions.setting?.parseValue?.(option) ?? option?.value ?? option;

export const textField = (props?: ReactFieldObject): ReactFieldObject => ({
  ...coreAddons.textField(),
  render: ({
    fieldOptions = {},
    value,
    onChange,
    ...fieldProps
  }: FieldRenderProps<string | number>) => (
    <TextField.Root
      { ...fieldProps }
      value={value ?? ''}
      { ...fieldOptions.setting?.placeholder && {
        placeholder: fieldOptions.t(fieldOptions.setting.placeholder),
      } }
      type={fieldOptions.setting?.valueType || 'text'}
      onValueChange={toFieldContent(onChange)}
    />
  ),
  ...props,
});

export const textareaField = (props?: ReactFieldObject): ReactFieldObject => ({
  ...coreAddons.textareaField(),
  render: ({
    fieldOptions = {},
    value,
    onChange,
    ...fieldProps
  }: FieldRenderProps<string>) => (
    <TextArea
      { ...fieldProps }
      rows={fieldProps.rows || 5}
      value={value ?? ''}
      { ...fieldOptions.setting?.placeholder && {
        placeholder: fieldOptions.t(fieldOptions.setting.placeholder),
      } }
      onValueChange={toFieldContent(onChange)}
    />
  ),
  ...props,
});

export const selectField = (props?: ReactFieldObject): ReactFieldObject => ({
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
        <Select.Content container={getContainer(fieldOptions)}>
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

export const tagsField = (props?: ReactFieldObject): ReactFieldObject => ({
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
      container={getContainer(fieldOptions)}
      onValueChange={toFieldContent(onChange)}
    />
  ),
  ...props,
});

export const colorField = (props?: ReactFieldObject): ReactFieldObject => ({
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
        placeholder: fieldOptions.t?.(fieldOptions.setting?.placeholder),
      } }
      container={getContainer(fieldOptions)}
      onValueChange={toFieldContent(onChange)}
    />
  ),
  ...props,
});

export const imageField = (props?: ReactFieldObject): ReactFieldObject => ({
  ...coreAddons.imageField(),
  render: ({
    fieldOptions = {},
    ...fieldProps
  }: ImageFieldProps & CommonFieldProps) => (
    <ImageField
      { ...fieldProps }
      className={classNames(
        fieldProps?.className,
        fieldOptions.setting?.props?.className
      )}
      setting={fieldOptions.setting}
      element={fieldOptions.element}
    />
  ),
  ...props,
});

export const dateField = (props?: ReactFieldObject): ReactFieldObject => ({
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
      container={getContainer(fieldOptions)}
      value={typeof value === 'string' ? new Date(value) : value ?? null}
      onValueChange={toFieldContent(onChange)}
    />
  ),
  ...props,
});

export const toggleField = (props?: ReactFieldObject): ReactFieldObject => ({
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

export const rowComponent = (
  props?: ReactComponentObject
): ReactComponentObject => ({
  ...coreAddons.rowComponent(),
  render: Row,
  options: [dragOption(), collapseOption(), backgroundColorOption()],
  ...props,
});

export const colComponent = (
  props?: ReactComponentObject
): ReactComponentObject => ({
  ...coreAddons.colComponent(),
  render: Col,
  ...props,
});

export const emptySpaceComponent = (
  props?: ReactComponentObject
): ReactComponentObject => ({
  ...coreAddons.emptySpaceComponent(),
  render: EmptySpace,
  options: [backgroundColorOption()],
  ...props,
});

export const titleComponent = (
  props?: ReactComponentObject
): ReactComponentObject => ({
  ...coreAddons.titleComponent(),
  render: Title,
  options: [backgroundColorOption()],
  ...props,
});

export const textComponent = (
  props?: ReactComponentObject
): ReactComponentObject => ({
  ...coreAddons.textComponent(),
  render: TextComponent,
  options: [backgroundColorOption()],
  ...props,
});

export const imageComponent = (
  props?: ReactComponentObject
): ReactComponentObject => ({
  ...coreAddons.imageComponent(),
  render: Image,
  options: [backgroundColorOption()],
  ...props,
});

export const buttonComponent = (
  props?: ReactComponentObject
): ReactComponentObject => ({
  ...coreAddons.buttonComponent(),
  render: Button,
  options: [backgroundColorOption()],
  ...props,
});

export const foldableComponent = (
  props?: ReactComponentObject
): ReactComponentObject => ({
  ...coreAddons.foldableComponent(),
  options: [dragOption(), collapseOption(), backgroundColorOption()],
  render: Foldable,
  ...props,
});

export const clickableComponent = (
  props?: ReactComponentObject
): ReactComponentObject => ({
  ...coreAddons.clickableComponent(),
  render: Clickable,
  options: [dragOption(), collapseOption(), backgroundColorOption()],
  ...props,
});

export const baseFields = (): ReactFieldObject[] => [
  textField(),
  textareaField(),
  selectField(),
  tagsField(),
  colorField(),
  imageField(),
  dateField(),
  toggleField(),
];

export const baseComponents = (): ReactComponentObject[] => [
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
  components: baseComponents(),
});

export const baseAddon = (opts: BaseAddonOptions = {}): AddonObject => ({
  ...coreAddons.baseAddon(opts),
  components: [coreComponentsGroup()],
  fields: baseFields(),
  overrides: [],
});
