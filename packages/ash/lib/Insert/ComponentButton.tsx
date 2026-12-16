import type { ComponentObject } from '@oakjs/core';
import { Draggable, classNames } from '@junipero/react';

import { useEditor } from '../hooks';
import { DRAG_DATA_KEY } from '../dnd';
import Icon from '../Icon';
import Text from '../Text';

export declare interface ComponentButtonProps {
  component: ComponentObject;
  onClick: (component: ComponentObject) => void;
  compact?: boolean;
}

/**
 * A component of the catalogue: click to insert it, or drag it onto the
 * canvas or the layers panel.
 */
const ComponentButton = ({
  component,
  onClick,
  compact,
}: ComponentButtonProps) => {
  const { setDragSource } = useEditor();

  return (
    <Draggable
      asChild
      data={{
        [DRAG_DATA_KEY]: { type: 'component', componentId: component.id },
      }}
      onDragStart={() => setDragSource({
        type: 'component', componentId: component.id,
      })}
      onDragEnd={() => setDragSource(null)}
    >
      <button
        type="button"
        onClick={() => onClick(component)}
        className={classNames(
          'flex items-center rounded-md border',
          'border-border bg-background cursor-grab text-foreground',
          'text-xs hover:border-input hover:bg-accent',
          'transition-colors min-w-0',
          compact
            ? 'gap-2 h-9 px-2'
            : 'flex-col justify-center gap-1 h-16 px-2',
        )}
      >
        <Icon className={compact ? 'size-4' : 'size-6'}>
          { typeof component.icon === 'function'
            ? (component.icon as any).bind(null, component)
            : component.icon }
        </Icon>
        <span className="truncate max-w-full">
          <Text>{ component.name }</Text>
        </span>
      </button>
    </Draggable>
  );
};

ComponentButton.displayName = 'ComponentButton';

export default ComponentButton;
