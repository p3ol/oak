import type { ReactNode, RefObject } from 'react';
import type {
  AddonObject,
  BaseSettingsOptions,
  ComponentObject,
  ComponentOverrideObject,
  ComponentSettingsFieldObject,
  ComponentTabOject,
  ElementObject,
  FieldContent,
  FieldObject,
  FieldOverrideObject,
  GetTextCallback,
  SettingOverrideObject,
} from '@oakjs/core';
import type { RendererComponent } from '@oakjs/react-renderer';

export declare type Tool = 'move' | 'pan';

export declare type Theme = 'light' | 'dark';

export declare interface ImageUploadCallbackResult {
  url: string;
  name: string;
  [key: string]: any;
}

export declare interface CommonFieldProps {
  fieldOptions?: {
    onChange?: (name: string, field: FieldContent) => void;
    setting?: ComponentSettingsFieldObject;
    floatingsRef?: RefObject<HTMLDivElement>;
    element?: ElementObject;
    field?: FieldObject;
    overrides?: any;
    t?: GetTextCallback;
    /**
     * Other users whose cursor is in this field, to display their carets &
     * selections (see `FieldCursors`)
     */
    collaborators?: FieldCollaborator[];
    /**
     * Shares the local selection in this field with the other users (`null`
     * when the field loses focus). Positions are defined by the field (e.g.
     * text offsets) and must be understood by the same field of other users.
     */
    onSelectionChange?(selection: FieldSelection | null): void;
  };
}

export declare interface AshFieldObject extends FieldObject {
  render?(props: Record<string, any> & CommonFieldProps): ReactNode;
}

/**
 * A component definition for ash. Its `render` method is a page renderer:
 * the component is rendered inside the builder canvas exactly like it will be
 * rendered on the final page.
 */
export declare interface AshComponentObject
  extends Omit<ComponentObject, 'render'> {
  render?: RendererComponent;
}

export declare interface AshComponentOverrideObject
  extends Omit<ComponentOverrideObject, 'render'> {
  render?: RendererComponent;
}

export declare interface AshFieldOverrideObject extends FieldOverrideObject {
  render?(props: Record<string, any> & CommonFieldProps): ReactNode;
}

/**
 * A page setting is defined like a component setting field (`type`, `key`,
 * `label`, `condition`...), and is displayed in the page properties.
 */
export declare type PageSettingObject = ComponentSettingsFieldObject;

export declare type PageValue = Record<string, any>;

/**
 * Values of the preview settings (see `PreviewSettingObject`)
 */
export declare type PreviewValue = Record<string, any>;

/**
 * A setting of the page properties' preview section, previewing a state of
 * the content in the canvas (e.g. a form that has been submitted, a logged in
 * user). Same settings as page settings (toggles, selects, groups,
 * conditions...), but their values are only used to preview the content:
 * they are never saved.
 */
export declare type PreviewSettingObject = PageSettingObject & {
  /**
   * Whether an element is displayed in the canvas, depending on the
   * setting's value. Elements that are not displayed are still listed (and
   * can be selected) in the layers. Settings hidden by their `condition` don't
   * hide anything.
   */
  isElementDisplayed?(
    element: ElementObject,
    value: any,
    previewValue: PreviewValue,
  ): boolean;
  /**
   * Called when an element of the canvas emits an event (e.g. a clickable
   * whose action isn't a link, links are never followed in the canvas), so
   * that the content can be interacted with like once published (the same
   * way foldables can be opened). Returns the setting's new value, or
   * `undefined` to keep it.
   */
  onElementEvent?(
    element: ElementObject,
    value: any,
    eventName?: string,
  ): any;
  fields?: PreviewSettingObject[];
};

export declare interface AshAddonObject extends Omit<
  AddonObject, 'components' | 'fields' | 'overrides'
> {
  /** Settings displayed in the page properties */
  pageSettings?: PageSettingObject[];
  /**
   * Settings displayed in the page properties' preview section, previewing
   * states of the content in the canvas
   */
  previewSettings?: PreviewSettingObject[];
  components?: (AshComponentObject | ComponentTabOject | any)[];
  fields?: AshFieldObject[];
  overrides?: (
    AshComponentOverrideObject |
    AshFieldOverrideObject |
    SettingOverrideObject
  )[];
}

export declare interface BaseAddonOptions extends BaseSettingsOptions {}

export declare interface PagePreset {
  id: string;
  name: string | ((t: GetTextCallback) => string);
  width: number;
}

export declare interface PreviewModeRenderProps {
  /** The editable page (it must be rendered once) */
  children: ReactNode;
  /** Width of the previewed screen, in px */
  width: number;
}

/**
 * Describes how the content is displayed on the final website (e.g. inside
 * an article, as a modal...), to preview it in context inside the canvas.
 */
export declare interface PreviewMode {
  id: string;
  name: string | ((t: GetTextCallback) => string);
  icon?: ReactNode;
  /** Classes added to the editable page */
  frameClassName?: string;
  /** Renders the surroundings of the page. Defaults to the page alone */
  render?(props: PreviewModeRenderProps): ReactNode;
}

export declare interface CanvasPanel {
  /** Side of the canvas the panel is displayed on (default: right) */
  side?: 'left' | 'right';
  /** Whether the panel is opened when the builder is displayed (default: true) */
  defaultOpened?: boolean;
  /** Initial width of the panel, in px (default: 420) */
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  /**
   * Content of the panel. It is rendered inside the builder: it can use the
   * builder hooks.
   */
  render(): ReactNode;
}

/**
 * Where something dragged can be dropped: at `index` of the `container`
 * array, which belongs to `owner` (null for the root container).
 */
export declare interface DropTarget {
  container: ElementObject[];
  owner: ElementObject | null;
  containerKey: string;
  index: number;
}

export declare type DragSource =
  | {
    type: 'element';
    /** Element being dragged */
    id: string;
    /**
     * Elements moved together, when dragging one of several selected
     * elements (in the order of the content)
     */
    ids?: string[];
  }
  | { type: 'component'; componentId: string };

export declare interface DropIndicator {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: 'line' | 'box';
}

/**
 * Undo/redo handled outside of the builder (e.g. by Yjs's UndoManager). The
 * builder's own history is disabled when one is given.
 */
export declare interface HistoryController {
  canUndo: boolean;
  canRedo: boolean;
  undo(): void;
  redo(): void;
}

/**
 * Another user editing the same content, displayed in the canvas & layers
 */
export declare interface Collaborator {
  /** Unique id of the collaborator (e.g. Yjs's awareness client id) */
  id: string | number;
  name?: string;
  /** Any css color. Defaults to a color derived from the id */
  color?: string;
  /** Id of the element selected by the collaborator */
  selectedId?: string | null;
  /** Position of the collaborator's cursor in a field */
  cursor?: FieldCursor | null;
}

/** A selection inside a field (a caret when `anchor === head`) */
export declare interface FieldSelection {
  anchor: number;
  head: number;
}

export declare interface FieldCursor extends FieldSelection {
  /** Id of the edited element (`null` for page settings) */
  elementId: string | null;
  /** Key of the edited setting (e.g. `content`) */
  key: string;
}

/** A collaborator whose cursor is in a field */
export declare interface FieldCollaborator extends FieldSelection {
  id: string | number;
  name?: string;
  /** Css color */
  color: string;
}
