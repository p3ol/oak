import type { Component, ComponentObject, ElementObject } from '@oakjs/core';
import {
  type ComponentPropsWithoutRef,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { Droppable, classNames } from '@junipero/react';

import { useBuilder } from '../hooks';
import Element from '../Element';
import Catalogue, { type CatalogueRef } from '../Catalogue';

export declare interface ContainerProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'content'> {
  element?: ElementObject;
  content?: ElementObject[];
  component?: ComponentObject | Component;
  depth?: number;
  droppable?: boolean;
}

const Container = ({
  element,
  component,
  className,
  droppable = true,
  content = [],
  depth = 0,
  ...rest
}: ContainerProps) => {
  const prependCatalogueRef = useRef<CatalogueRef>(null);
  const appendCatalogueRef = useRef<CatalogueRef>(null);
  const { builder, addons, catalogueEnabled } = useBuilder();
  const override = useMemo(() => (
    builder.getOverride('component', component?.id) as ComponentObject
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [component, builder, addons]);

  const onPrepend = (c: Component | ComponentObject) => {
    prependCatalogueRef.current?.close();
    builder.addElement?.({}, {
      parent: content,
      position: 'before',
      component: c,
    });
  };

  const onAppend = (c: Component | ComponentObject) => {
    appendCatalogueRef.current?.close();
    builder.addElement?.({}, {
      parent: content,
      position: 'after',
      component: c,
    });
  };

  const onDrop = useCallback((
    data: ElementObject,
  ) => {
    if (
      component?.disallow?.includes?.(data.type) ||
      override?.disallow?.includes?.(data.type)
    ) {
      return;
    }

    builder.moveElement?.(data, element, {
      parent: content,
      position: 'after',
    });
  }, [builder, content, element, component, override]);

  const onPasteBefore = (elmt: ElementObject) => {
    prependCatalogueRef.current?.close();
    builder.addElements([].concat(elmt || []), {
      parent: content,
      position: 'before',
      resetIds: true,
    });
  };

  const onPasteAfter = (elmt: ElementObject) => {
    appendCatalogueRef.current?.close();
    builder.addElements([].concat(elmt || []), {
      parent: content,
      position: 'after',
      resetIds: true,
    });
  };

  return (
    <Droppable
      asChild
      disabled={
        content.length > 0 ||
        (override?.droppable ?? droppable) === false
      }
      onDrop={onDrop}
    >
      <div
        { ...rest }
        className={classNames(
          'oak-container flex-auto flex flex-col gap-2 p-4 rounded-[10px]',
          'data-over:bg-input',
          depth % 2 === 0 ? 'even bg-muted' : 'odd bg-background',
          className
        )}
        data-depth={depth}
      >
        { content.length > 0 && catalogueEnabled && (
          <Catalogue
            ref={prependCatalogueRef}
            component={component}
            onAppend={onPrepend}
            element={element}
            onPaste={onPasteBefore}
            className="inline-flex self-center small"
          />
        ) }

        { content.length > 0 && (
          <div className="content flex flex-col gap-4">
            { content.map((elt, i) => (
              <Element
                depth={depth + 1}
                key={elt.id || i}
                index={i}
                element={elt}
                parent={content}
                parentComponent={component}
              />
            )) }
          </div>
        ) }

        { catalogueEnabled && (
          <Catalogue
            ref={appendCatalogueRef}
            element={element}
            component={component}
            onAppend={onAppend}
            onPaste={onPasteAfter}
            className={classNames(
              'inline-flex self-center',
              { small: content.length > 0 }
            )}
          />
        )}
      </div>
    </Droppable>
  );
};

Container.displayName = 'Container';

export default Container;
