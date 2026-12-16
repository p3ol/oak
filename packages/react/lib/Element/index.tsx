import type {
  ComponentObject,
  ComponentOverride,
  ElementObject,
} from '@oakjs/core';
import {
  type ComponentPropsWithoutRef,
  type MouseEvent,
  type RefObject,
  useMemo,
  useRef,
  useState,
  useImperativeHandle,
  useCallback,
} from 'react';
import {
  CircleHelp,
  ClipboardCopy,
  Copy,
  Pencil,
  Settings,
  X,
} from 'lucide-react';
import {
  Draggable,
  Droppable,
  Tooltip,
  classNames,
} from '@junipero/react';

import type { EditableRef } from '../Editable';
import type { OakRef, ReactComponentObject } from '../types';
import { type ElementContextValue, ElementContext } from '../contexts';
import { copyToClipboard } from '../utils';
import { useBuilder } from '../hooks';
import DisplayableSettings from '../DisplayableSettings';
import Icon from '../Icon';
import Option from '../Option';
import Text from '../Text';
import Editable from '../Editable';
import DynamicComponent from '../DynamicComponent';

export interface ElementRef extends OakRef {
  innerRef: RefObject<HTMLDivElement>;
}

export interface ElementProps extends ComponentPropsWithoutRef<any> {
  ref?: RefObject<ElementRef>;
  element?: ElementObject;
  parent?: ElementObject[];
  parentComponent?: ComponentObject;
  className?: string;
  depth?: number;
}

const Element = ({
  ref,
  element,
  parent,
  parentComponent,
  className,
  depth = 0,
}: ElementProps) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const editableRef = useRef<EditableRef>(null);
  const [editableOpened, setEditableOpened] = useState(false);
  const [elementCollapsed, setElementCollapsed] = useState(false);
  const { builder, addons } = useBuilder();

  useImperativeHandle(ref, () => ({
    innerRef,
    isOak: true,
  }));

  const component = useMemo<ReactComponentObject>(() => (
    builder.getComponent(element?.type)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [element?.type, addons, builder]);
  const override = useMemo(() => (
    builder.getOverride('component', element?.type) as ComponentOverride
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [element?.type, builder, addons]);
  const parentOverride = useMemo(() => (
    builder.getOverride('component', parentComponent?.id) as ComponentOverride
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [parentComponent, builder, addons]);

  const getElementContext = useCallback((): ElementContextValue => {
    return {
      element,
      collapsed: elementCollapsed,
      toggleCollapse: () => setElementCollapsed(v => !v),
    };
  }, [element, elementCollapsed, setElementCollapsed]);

  const onDelete_ = (e: MouseEvent<HTMLAnchorElement>) => {
    e?.preventDefault();
    builder.removeElement(element.id as string, { parent });
  };

  const onDuplicate_ = (e: MouseEvent<HTMLAnchorElement>) => {
    e?.preventDefault();
    builder.duplicateElement(element, { parent });
  };

  const onDrop_ = useCallback((
    data: ElementObject,
    position: 'before' | 'after',
  ) => {
    if (
      parentComponent?.disallow?.includes?.(data.type) ||
      parentOverride?.disallow?.includes?.(data.type)
    ) {
      return;
    }

    builder.moveElement?.(data, element, { parent, position });
  }, [builder, element, parent, parentComponent, parentOverride]);

  const onPrintDebug = (e: MouseEvent<HTMLAnchorElement>) => {
    e?.preventDefault();
    // eslint-disable-next-line no-console
    console.log('Component', component, '\nElement', element,
      '\nOverride', override, '\nParent', parent);
  };

  const onCopy_ = (e: MouseEvent<HTMLAnchorElement>) => {
    e?.preventDefault();
    copyToClipboard(JSON.stringify(element));
  };

  const unfoldBlock = useCallback((e: MouseEvent<HTMLElement>) => {
    e?.preventDefault();

    if (elementCollapsed) {
      setElementCollapsed(false);
    }
  }, [elementCollapsed, setElementCollapsed]);

  const rendered = (
    <DynamicComponent
      renderer={override?.render || component?.render}
      element={element}
      component={component}
      override={override}
      parentComponent={parentComponent}
      parent={parent}
      builder={builder}
      depth={depth}
      className={element.className}
    />
  );

  return (
    <ElementContext value={getElementContext()}>
      <Droppable
        asChild
        ref={innerRef}
        onDrop={onDrop_}
        disabled={
          (override?.droppable ?? component?.droppable) === false
        }
      >
        <Draggable
          asChild
          data={element}
          disabled={
            (override?.draggable ?? component?.draggable) === false ||
            editableOpened
          }
        >
          <div
            className={classNames(
              'oak element relative flex-none',
              'type-' + (component?.id || 'unknown'),
              className
            )}
          >
            { component?.hasCustomInnerContent && !elementCollapsed
              ? rendered : component ? (
                <div
                  className={classNames(
                    'inner flex gap-2 p-4 items-stretch min-h-[50px]',
                    'rounded-[10px] text-foreground',
                    depth % 2 === 0 ? 'even bg-muted' : 'odd bg-background',
                    { 'cursor-pointer': elementCollapsed },
                  )}
                  onClick={unfoldBlock}
                >
                  <Icon className="text-primary">
                    { typeof component?.icon === 'function'
                      ? component.icon.bind(null, component)
                      : component?.icon}
                  </Icon>
                  <div
                    className={classNames(
                      'element-info flex-auto flex flex-col',
                      'gap-2 justify-between'
                    )}
                  >
                    <div className="flex items-center">
                      <h6 className="inline m-0 text-base font-semibold">
                        <Text>{ component?.name as string }</Text>
                      </h6>
                      { elementCollapsed && (
                        <span
                          className="text-xs text-muted-foreground ml-1"
                        >
                          <Text name="core.components.collapsed">
                            (expand to see inner content)
                          </Text>
                        </span>
                      )}
                    </div>
                    { !elementCollapsed && rendered && (
                      <div className="element-content flex-auto">
                        { rendered }
                      </div>
                    ) }

                    <DisplayableSettings
                      element={element}
                      component={component}
                      override={override}
                    />
                  </div>
                </div>
              ) : (
                <div
                  className={classNames(
                    'inner flex gap-2 p-4 min-h-[50px] rounded-[10px]',
                    'text-foreground',
                    depth % 2 === 0 ? 'even bg-muted' : 'odd bg-background',
                  )}
                >
                  <Icon className="text-primary">
                    <CircleHelp />
                  </Icon>
                  <div className="element-info">
                    <h6 className="m-0 mb-2 text-base font-semibold">
                      <Text name="core.components.unknown">Unknown</Text>
                    </h6>
                    <div className="element-content">
                      { JSON.stringify(element) }
                    </div>
                  </div>
                </div>
              ) }

            <div
              className={classNames(
                'options absolute flex items-center w-auto',
                component?.hasCustomInnerContent
                  ? 'oak-has-inner-content bottom-full left-0 z-3'
                  : 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
                { opened: editableOpened }
              )}
            >
              { (override?.removable ?? component?.removable ?? true) && (
                <Option
                  option={{ icon: <X /> }}
                  className="remove"
                  onClick={onDelete_}
                  name={<Text name="core.tooltips.remove">Remove</Text> }
                />
              )}
              { (override?.duplicable ?? component?.duplicable) && (
                <Option
                  option={{ icon: <Copy /> }}
                  className="duplicate"
                  onClick={onDuplicate_}
                  name={(
                    <Text name="core.tooltips.duplicate">Duplicate</Text>
                  )}
                />
              ) }
              { (override?.copyable ?? component?.copyable) && (
                <Option
                  option={{ icon: <ClipboardCopy /> }}
                  className="copy"
                  onClick={onCopy_}
                  name={<Text name="core.tooltips.copy">Copy</Text>}
                />
              ) }
              { (component?.options || []).map((o, i) => (
                <DynamicComponent
                  renderer={o.render}
                  key={i}
                  option={o}
                  className="option"
                  element={element}
                  elementInnerRef={innerRef}
                  editableRef={editableRef}
                  parent={parent}
                  component={component}
                  builder={builder}
                  index={i}
                />
              )) }
              { (override?.editable ?? component?.editable) && (
                <Editable
                  element={element}
                  component={component}
                  ref={editableRef}
                  setOpened={setEditableOpened}
                  opened={editableOpened}
                >
                  <Option
                    option={{ icon: <Pencil /> }}
                    className="edit"
                    name={<Text name="core.tooltips.edit">Edit</Text>}
                  />
                </Editable>
              ) }
            </div>
            { builder.options.debug && (
              <Tooltip.Simple
                text="Print debug in console"
                side="left"
              >
                <span
                  className={classNames(
                    'debug absolute bottom-[5px] right-[5px] z-10',
                    'cursor-pointer',
                  )}
                  onClick={onPrintDebug}
                >
                  <Settings className="size-3.5 text-muted-foreground" />
                </span>
              </Tooltip.Simple>
            ) }
          </div>
        </Draggable>
      </Droppable>
    </ElementContext>
  );
};

Element.displayName = 'Element';

export default Element;
