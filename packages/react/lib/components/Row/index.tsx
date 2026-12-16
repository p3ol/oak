import type {
  Builder,
  ComponentObject,
  ComponentOverride,
  ComponentOverrideObject,
  ElementObject,
} from '@oakjs/core';
import {
  type ComponentPropsWithoutRef,
  type Key,
  useCallback,
  useMemo,
} from 'react';
import { Droppable, classNames, omit } from '@junipero/react';

import { useBuilder } from '../../hooks';
import Col from '../Col';

export interface RowProps extends ComponentPropsWithoutRef<'div'> {
  element: ElementObject;
  parent: ElementObject[];
  parentComponent: ComponentObject;
  builder: Builder;
  component?: ComponentObject;
  override?: ComponentOverrideObject;
  depth?: number;
}

const Row = ({
  element,
  override,
  parent,
  parentComponent,
  className,
  depth = 0,
  ...rest
}: RowProps) => {
  const { builder, addons } = useBuilder();
  const parentOverride = useMemo(() => (
    builder.getOverride('component', parentComponent?.id) as ComponentOverride
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [parentComponent, builder, addons]);

  const onDivide = (index: number, isBefore: boolean) => {
    if (!element.cols || element.cols.length <= 0) {
      element.cols = [{
        content: [],
        id: builder.generateId(),
        style: {},
        type: 'col',
      }];
    }

    element.cols.splice(isBefore ? index : index + 1, 0, {
      content: [],
      id: builder.generateId(),
      style: {},
      type: 'col',
    });

    builder.setElement(
      element.id as string,
      { cols: element.cols },
      { element }
    );
  };

  const onRemoveCol = (index: number) => {
    if (element.cols?.length > 0) {
      element.cols.splice(index, 1);
    }

    if (element.cols?.length <= 0) {
      builder.removeElement(element.id as string, { parent });
    } else {
      builder.setElement(
        element.id as string,
        { cols: element.cols },
        { element }
      );
    }
  };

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
  }, [builder, element, parent, parentComponent, parentOverride]);

  return (
    <>
      { !element.collapsed && (
        <div
          { ...omit(rest, ['builder', 'component']) }
          className={classNames(
            'wrapper',
            depth % 2 === 0 ? 'even' : 'odd',
            className,
          )}
        >
          <Droppable asChild onDrop={onDropElement.bind(null, 'before')}>
            <div className="drop-zone before" />
          </Droppable>
          <div
            className={classNames(
              'row-content flex flex-wrap w-full gap-2',
              '[--col-gap:calc(var(--spacing)*2)]',
              element.settings?.flexDirection &&
              'flex-' + element.settings.flexDirection,
              element.settings?.alignItems
                ? 'items-' + element.settings.alignItems
                : /col/.test(element.settings?.flexDirection)
                  ? 'items-stretch' : 'items-start',
              element.settings?.justifyContent &&
              'justify-' + element.settings.justifyContent,
            )}
          >
            { element?.cols?.map((col: ElementObject, i: Key) => (
              <Col
                key={i}
                depth={depth}
                element={col}
                parent={element.cols}
                parentOverride={override}
                onPrepend={onDivide.bind(null, i, true)}
                onAppend={onDivide.bind(null, i, false)}
                onRemove={onRemoveCol.bind(null, i)}
              />
            )) }
          </div>
          <Droppable asChild onDrop={onDropElement.bind(null, 'after')}>
            <div className="drop-zone after" />
          </Droppable>
        </div>
      )}
    </>
  );
};

Row.displayName = 'Row';

export default Row;
