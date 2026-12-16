import {
  type ComponentPropsWithoutRef,
  type DragEvent,
  type MouseEvent,
  type RefObject,
  useCallback,
  useMemo,
  useState,
} from 'react';
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { Draggable, classNames } from '@junipero/react';
import type {
  ComponentOptionObject,
  ComponentOverride,
  ElementObject,
} from '@oakjs/core';

import type { EditableRef } from './Editable';
import type { ReactComponentOptionObject } from './types';
import { useBuilder, useElement } from './hooks';
import Option from './Option';
import Text from './Text';

export interface DragOptionProps extends ComponentPropsWithoutRef<'a'> {
  element: ElementObject;
  elementInnerRef: RefObject<HTMLElement>;
  editableRef: RefObject<EditableRef>;
}

export const DragOption = ({
  element,
  elementInnerRef,
  editableRef,
  className,
}: DragOptionProps) => {
  const [hasTooltip, setHasTooltip] = useState(true);
  const { builder } = useBuilder();

  const override = useMemo(() => (
    builder.getOverride('component', element?.type) as ComponentOverride
  ), [builder, element]);

  const onBeforeDragStart = (e: DragEvent) => {
    setHasTooltip(false);

    // Elements with the DRAG_OPTION (like row) are not directly draggable,
    // so they don't benefit from junipero's Draggable attributes
    // We have to manually add the `data-dragging` attribute to the element
    // before generating the drag image
    // We can't use the `dragImage` prop of the Draggable component either
    // because it would rely on useEffect and would rerender the Draggable
    // before being able to set the drag image
    elementInnerRef.current.setAttribute('data-dragging', '');
    e.dataTransfer.setDragImage(elementInnerRef.current, 0, 0);
    elementInnerRef.current.removeAttribute('data-dragging');
  };

  const onDragEnd = () => {
    setHasTooltip(true);
  };

  const onMouseDown = () => {
    editableRef.current?.forceClose();
    setHasTooltip(false);
  };

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
  };

  const canDrag = override?.draggable ?? element?.draggable ?? true;

  return canDrag ? (
    <Draggable
      asChild
      onBeforeDragStart={onBeforeDragStart}
      onDragEnd={onDragEnd}
      data={element}
    >
      <Option
        onMouseDown={onMouseDown}
        onClick={onClick}
        option={{ icon: <GripVertical /> }}
        className={classNames(className, 'oak-drag-handle')}
        name={<Text name="core.tooltips.move" default="Move" />}
        tooltipProps={{ disabled: !hasTooltip }}
      />
    </Draggable>
  ) : null;
};

export const dragOption = (): ComponentOptionObject => ({
  render: (props: DragOptionProps) => <DragOption {...props} />,
});

export const collapseOption = (): ReactComponentOptionObject => ({
  render: function CollapseOption ({ className }) {
    const { collapsed, toggleCollapse } = useElement();

    const onClick = useCallback((e: MouseEvent<HTMLElement>) => {
      e.preventDefault();
      toggleCollapse?.();
    }, [toggleCollapse]);

    return (
      <Option
        onClick={onClick}
        option={{ icon: collapsed ? <ChevronDown /> : <ChevronUp /> }}
        className={classNames(className)}
        name={(
          <Text
            name={`core.tooltips.expand.${collapsed ? 'more' : 'less'}`}
            default={collapsed ? 'Expand' : 'Collapse'}
          />
        )}
      />
    );
  },
});

export const backgroundColorOption = (): ReactComponentOptionObject => ({
  render: ({ element = {} }) =>
    (element.styles?.backgroundColor || element.styles?.backgroundImage) && (
      <div
        className={classNames(
          'order-last ml-2 rounded-full w-[15px]',
          'h-[15px] bg-no-repeat bg-center bg-cover',
        )}
        style={{
          backgroundColor: element.styles?.backgroundColor,
          ...element.styles?.backgroundImage && {
            backgroundImage: `url("${element.styles?.backgroundImage.url}")`,
          },
        }}
      />
    ),
});
