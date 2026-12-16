import type {
  AutoPlacementOptions,
  FlipOptions,
  Middleware,
  Placement,
  ShiftOptions,
} from '@floating-ui/react';

import type { Component, ComponentOverride } from './classes';
import type Builder from './Builder';

export type GetTextCallback = (key: string | GetTextCallback, def?: any) => any;
export type GetTextShallowCallback = (t: GetTextCallback) => any;

export declare type EmitterCallback = (...args: any[]) => void;

export declare type ElementId = string | number;

export declare interface FloatingSettings {
  placement?: Placement;
  shift?: ShiftOptions & {
    enabled?: boolean;
  };
  autoPlacement?: AutoPlacementOptions & {
    enabled?: boolean;
  };
  flip?: FlipOptions & {
    enabled?: boolean;
  };
  middleware?: Middleware[];
}

export declare interface ElementObject {
  id?: ElementId;
  type?: string;
  content?: string | ((content: string) => any) | ElementObject[];
  [_: string]: any;
}

export interface ComponentOptionObject {
  icon?: any;
  render?(props?: any): any;
}

export declare interface ComponentSettingsFieldKeyTuple {
  from: string;
  to: string;
  default: any;
}

export declare interface FieldObject {
  type: string;
  props?: object;
  tab?: string;
  render?(props: any, opts?: any): any; // TODO fix this
  deserialize?(val: string): any;
  onChange?<T = any>(
    field: FieldContent<T>,
    element?: ElementObject
  ): void;
}

export declare interface ComponentOverrideObject {
  id?: string;
  type?: 'component';
  targets?: string[];
  fields?: ComponentSettingsFieldObject[];
  construct?(opts?: { builder?: Builder }): ElementObject;
  deserialize?(
    elmt?: ElementObject,
    opts?: { builder?: Builder }
  ): ElementObject;
  render?(props?: any, opts?: any): any; // TODO fix this
  sanitize?(elmt?: ElementObject, opts?: {
    builder: Builder;
  }): ElementObject;
  duplicate?(elmt?: ElementObject): ElementObject;
  priority?: number;
  usable?: boolean;
  editable?: boolean;
  duplicable?: boolean;
  copyable?: boolean;
  draggable?: boolean;
  droppable?: boolean;
  removable?: boolean;
  containerEditable?: boolean;
  disallow?: string[];
}

export declare interface FieldOverrideObject {
  type: 'field';
  construct?(opts?: {
    builder?: Builder;
    element?: ElementObject;
  }): ElementObject;
  targets?: string[];
  props?: Record<string, any>;
  id?: string;
  render?(props?: any): any;
  priority?: number;
  onChange?<T = any>(
    name: string,
    field: FieldContent<T>,
    element?: ElementObject
  ): void;
}

export declare interface SettingOverrideObject {
  type: 'setting';
  targets?: string[];
  key?: string | string[] | ComponentSettingsFieldKeyTuple[];
  id?: string;
  label?: string | GetTextCallback | GetTextShallowCallback;
  title?: string | GetTextCallback | GetTextShallowCallback;
  info?: string | GetTextCallback | GetTextShallowCallback;
  description?: string | GetTextCallback | GetTextShallowCallback;
  placeholder?: string | GetTextCallback | GetTextShallowCallback;
  default?: ComponentSettingDefaultValue;
  displayable?: boolean;
  fieldType?: string;
  valueType?: string;
  priority?: number;
  options?: any[];
  fields?: (ComponentSettingsFieldObject)[];
  props?: Record<string, any>;
  parseTitle?(value: any): string;
  parseValue?(value: any): any;
  serialize?:(value: any) => any;
  deserialize?:(value: any) => any;
  condition?(element: Element | ElementObject, opts?: {
    component: Component | ComponentObject;
    builder: Builder;
  }): boolean;
}

export declare interface ComponentSettingsFieldOptionObject {
  value?: any;
  title?: string | GetTextCallback | GetTextShallowCallback;
  imageTransformation?: {
    width: number;
    height: number;
  };
}

export declare type ComponentSettingDefaultValue =
  | string
  | number
  | boolean
  | any[]
  | Record<string, any>
  | ((elmt: ElementObject, opts?: { builder?: Builder }) =>
      ComponentSettingDefaultValue);

export declare interface ComponentSettingsFieldObject {
  name?: string;
  priority?: number;
  type: string | null;
  key?: string | string[];
  tab?: string;
  id?: string;
  label?: string | GetTextCallback | GetTextShallowCallback;
  info?: string | GetTextCallback | GetTextShallowCallback;
  description?: string | GetTextCallback | GetTextShallowCallback;
  title?: string | GetTextCallback | GetTextShallowCallback;
  placeholder?: string | GetTextCallback | GetTextShallowCallback;
  default?: ComponentSettingDefaultValue;
  options?: ComponentSettingsFieldOptionObject[] | Record<string, any>[];
  displayable?: boolean | ((element: Element | ElementObject, opts?: {
    component: Component | ComponentObject;
    builder: Builder;
  }) => boolean);
  valueType?: string;
  fields?: ComponentSettingsFieldObject[];
  props?: Record<string, any>;
  checkedLabel?: string | GetTextCallback | GetTextShallowCallback;
  uncheckedLabel?: string | GetTextCallback | GetTextShallowCallback;
  parseTitle?(value: any): string;
  parseValue?(value: any): any;
  condition?(element: Element | ElementObject, opts?: {
    component: ComponentObject;
    builder: Builder;
  }): boolean;
  display?: (value: any) => any;
  disabled?: boolean;
  required?: boolean;
}

export declare interface ComponentSettingsTabObject {
  id: string;
  type?: string;
  priority?: number;
  tab?: string;
  title?: string | GetTextCallback | GetTextShallowCallback;
  floatingSettings?: FloatingSettings | (() => FloatingSettings);
  fields?: (ComponentSettingsFieldObject)[];
  condition?(element: Element | ElementObject, opts?: {
    component: Component | ComponentObject;
    builder: Builder;
  }): boolean;
  renderForm?(props: any): any;
}

export declare class ComponentSettingsFormObject {
  title?: string | GetTextCallback | GetTextShallowCallback;
  floatingSettings?: FloatingSettings | (() => FloatingSettings);
  defaults?: any;
  fields?: (
    ComponentSettingsTabObject |
    ComponentSettingsFieldObject
  )[];
}

export declare interface ComponentObject {
  type?: string;
  id?: string;
  group?: string;
  icon?: any;
  name?: string | GetTextCallback | GetTextShallowCallback;
  hasCustomInnerContent?: boolean;
  draggable?: boolean;
  droppable?: boolean;
  usable?: boolean;
  editable?: boolean;
  duplicable?: boolean;
  copyable?: boolean;
  removable?: boolean;
  containerEditable?: boolean;
  options?: ComponentOptionObject[];
  settings?: ComponentSettingsFormObject | ComponentSettingsTabObject;
  disallow?: string[];
  render?(props?: any): any;
  deserialize?: (
    elmt?: ElementObject,
    opts?: { builder: Builder }
  ) => ElementObject;
  serialize?: (
    element: Partial<ElementObject>,
    opts?: { builder: Builder }
  ) => ElementObject;
  sanitize?(
    element: ElementObject, { builder }: { builder: Builder }
  ): ElementObject
  construct?(opts?: { builder?: Builder }): ElementObject;
  beforeInsert?(opts: { builder: Builder }): ComponentBeforeInsertResult |
    Promise<ComponentBeforeInsertResult>;
  duplicate?(elmt?: ElementObject): ElementObject;
  getContainers?(element: ElementObject): ElementObject[][];
}

export declare type ComponentBeforeInsertResult =
  Partial<ElementObject> | false | null | undefined;

export declare interface ComponentsGroupObject {
  type: string;
  id: string;
  name: string | GetTextCallback | GetTextShallowCallback;
  usable?: boolean;
  components: (ComponentObject)[];
}

export declare interface TextsSheetObject {
  id: string;
  texts: Record<string, any>;
}

export declare interface ComponentTabOject {
  id: string;
  title: string | GetTextCallback | GetTextShallowCallback;
  components: (Component | ComponentObject)[];
}

export declare interface AddonObject {
  components?: (ComponentObject | ComponentTabOject)[];
  fields?: (FieldObject)[];
  texts?: (TextsSheetObject)[];
  overrides?: (
    ComponentOverrideObject |
    FieldOverrideObject |
    SettingOverrideObject
  )[];
  settings?: (
    ComponentSettingsTabObject |
    ComponentSettingsFieldObject
  )[];
}

export declare interface BuilderObject {
  debug?: boolean;
  generateId?: () => string | number
  historyLimit?: number;
  /**
   * Set to false to disable the built-in undo/redo history, e.g. when it is
   * handled by a collaboration tool (like Yjs's UndoManager)
   */
  history?: boolean;
  overrideStrategy?: 'last' | 'merge';
  content?: ElementObject[];
  addons?: AddonObject[];
  defaults?: Record<string, any>;
  onChange?(content: ElementObject[]): void;
}

export declare interface ElementSettingsComplexKey {
  from: string,
  to: string,
  default?: string
}

export declare type ElementSettingsKeyObject =
  | string
  | ElementSettingsComplexKey
  | (string | ElementSettingsComplexKey)[];

export declare interface StoreSanitizeOptions {
  component?: Component | ComponentObject;
  override?: ComponentOverride;
  resetIds?: boolean;
}

export declare interface StoreFindOptions {
  parent?: ElementObject[];
}

export declare type StoreFindDeepOptions = Partial<StoreFindOptions & {
  deep?: boolean;
}>;

export declare interface FieldContent<T = any> {
  valid?: boolean;
  checked?: boolean;
  value?: T;
}

export type EventCallback = (eventName: string, ...args: any[]) => void;

export declare interface BaseSettingsOptions {
  darkMode?: boolean;
}
