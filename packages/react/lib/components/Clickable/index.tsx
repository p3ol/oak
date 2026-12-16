import type {
  Builder,
  ComponentObject,
  ComponentOverride,
  ElementObject,
} from '@oakjs/core';
import { type ComponentPropsWithoutRef, useCallback, useMemo } from 'react';
import { Droppable, omit, classNames } from '@junipero/react';

import { useBuilder } from '../../hooks';
import Text from '../../Text';
import Container from '../../Container';

export interface ClickableProps extends ComponentPropsWithoutRef<'div'> {
  element: ElementObject;
  parent: ElementObject[];
  component: ComponentObject;
  parentComponent: ComponentObject;
  builder: Builder;
  depth?: number;
}

const Clickable = ({
  component,
  parentComponent,
  element,
  parent,
  className,
  depth = 0,
  ...rest
}: ClickableProps) => {
  const { builder, addons } = useBuilder();
  const parentOverride = useMemo(() => (
    builder.getOverride('component', parentComponent?.id) as ComponentOverride
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [builder, parentComponent, addons]);

  const onDropElement = useCallback((
    position: 'before' | 'after',
    data: ElementObject,
  ) => {
    if (
      parentComponent?.disallow?.includes?.(data.type) ||
      parentOverride?.disallow?.includes?.(data.type)
    ) {
      return;
    }

    builder.moveElement?.(data, element, { parent, position });
  }, [
    element, parent, parentComponent,
    parentOverride, builder,
  ]);

  return (
    <>
      { !element.collapsed && (
        <div
          { ...omit(rest, ['builder']) }
          className={classNames(
            'wrapper',
            depth % 2 === 0 ? 'even' : 'odd',
            className,
          )}
          data-depth={depth}
        >
          <Droppable asChild onDrop={onDropElement.bind(null, 'before')}>
            <div className="drop-zone before" />
          </Droppable>
          <div
            className={classNames(
              'sections flex flex-col gap-4 p-4 rounded-[0_10px_10px_10px]',
              depth % 2 === 0 ? 'bg-muted' : 'bg-background',
            )}
          >
            <div className="section">
              <div
                className="title text-small text-muted-foreground"
              >
                <Text name="core.components.clickable.sectionsTitle.content">
                  Clickable content
                </Text>
              </div>
              <Container
                depth={depth + 1}
                element={element}
                content={element.content as ElementObject[]}
                component={component}
              />
            </div>
          </div>
          <Droppable asChild onDrop={onDropElement.bind(null, 'after')}>
            <div className="drop-zone after" />
          </Droppable>
        </div>
      )}
    </>
  );
};

Clickable.displayName = 'Clickable';

export default Clickable;
