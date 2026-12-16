import type {
  ComponentObject,
  ComponentOverride,
  ComponentOverrideObject,
  ElementObject,
} from '@oakjs/core';
import {
  type ComponentPropsWithoutRef,
  type Key,
  type MouseEvent,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import {
  FoldHorizontal,
  Pencil,
  Plus,
  UnfoldHorizontal,
  X,
} from 'lucide-react';
import { Droppable, Tooltip, classNames } from '@junipero/react';

import { useBuilder } from '../../hooks';
import Catalogue, { type CatalogueRef } from '../../Catalogue';
import Editable, { type EditableRef } from '../../Editable';
import Element from '../../Element';
import Option from '../../Option';
import Text from '../../Text';

export interface ColProps extends ComponentPropsWithoutRef<'div'> {
  element: ElementObject;
  parent: ElementObject[];
  parentOverride?: ComponentOverrideObject;
  depth?: number;
  onPrepend?: () => void;
  onAppend?: () => void;
  onRemove?: () => void;
}

const Col = ({
  element,
  className,
  parentOverride,
  parent = [],
  depth = 0,
  onPrepend,
  onAppend,
  onRemove,
}: ColProps) => {
  const editableRef = useRef<EditableRef>(null);
  const prependCatalogueRef = useRef<CatalogueRef>(null);
  const appendCatalogueRef = useRef<CatalogueRef>(null);
  const {
    builder,
    floatingsRef,
    addons,
    catalogueEnabled,
  } = useBuilder();
  const component = useMemo(() => (
    builder.getComponent?.(element.type)
  ), [element.type, builder]);
  const override = useMemo(() => (
    builder.getOverride('component', element?.type) as ComponentOverride
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [builder, element?.type, addons]);

  const onPrependCol_ = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onPrepend?.();
  };

  const onAppendCol_ = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onAppend?.();
  };

  const onRemove_ = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onRemove?.();
  };

  const onPrepend_ = (component: ComponentObject) => {
    prependCatalogueRef.current?.close();
    builder.addElement?.({}, {
      parent: element.content as ElementObject[],
      position: 'before',
      component,
    });
  };

  const onAppend_ = (component: ComponentObject) => {
    appendCatalogueRef.current?.close();
    builder.addElement?.({}, {
      parent: element.content as ElementObject[],
      position: 'after',
      component,
    });
  };

  const onDrop_ = useCallback((
    data: ElementObject,
  ) => {
    if (
      component?.disallow?.includes?.(data.type) ||
      override?.disallow?.includes?.(data.type)
    ) {
      return;
    }

    builder.moveElement?.(data, element, {
      parent: element.content as ElementObject[],
      position: 'after',
    });
  }, [builder, element, component, override]);

  const onPasteBefore_ = (elmt: ElementObject) => {
    prependCatalogueRef.current?.close();
    builder.addElements([].concat(elmt || []), {
      parent: element.content as ElementObject[],
      position: 'before',
      resetIds: true,
    });
  };

  const onPasteAfter_ = (elmt: ElementObject) => {
    appendCatalogueRef.current?.close();
    builder.addElements([].concat(elmt || []), {
      parent: element.content as ElementObject[],
      position: 'after',
      resetIds: true,
    });
  };

  const canEditContainers = useMemo(() =>
    override?.containerEditable ?? component?.containerEditable ?? true
  , [override, component]);

  return (
    <div
      className={classNames(
        'column',
        'relative z-2 flex max-w-full min-h-[120px] items-center gap-2',
        'rounded-[10px] first:rounded-tl-none',
        depth % 2 === 0 ? 'bg-muted' : 'bg-background',
        {
          'flex-none': element.size === 'auto',
          'flex-1': !element.size || element.size === 'fluid',
          'col-basis-full': element.size === 12,
          'py-8 px-4': !canEditContainers,
          'py-2': canEditContainers,
          [`col-basis-${element.size}/12`]: Number.isInteger(element.size) &&
            element.size > 0 &&
            element.size < 12,
        },
        className
      )}
    >
      { canEditContainers && (
        <Tooltip.Simple
          side="right"
          container={floatingsRef?.current || '.oak'}
          text={<Text name="core.tooltips.addColumn">Add column</Text>}
        >
          <a
            className={classNames(
              'divider prepend flex items-center h-[50px] no-underline',
              'rounded-r-[5px] bg-input text-muted-foreground',
              'dark:text-foreground hover:bg-primary',
              'hover:text-primary-foreground',
            )}
            href="#"
            draggable={false}
            onClick={onPrependCol_}
          >
            <Plus className="size-[18px]" />
          </a>
        </Tooltip.Simple>
      )}

      <Droppable
        asChild
        disabled={
          element.content.length > 0 ||
          (
            override?.droppable ??
            component?.droppable ??
            parentOverride?.droppable
          ) === false
        }
        onDrop={onDrop_}
      >
        <div
          className={classNames(
            'col-inner flex-auto flex flex-col gap-2',
            'data-over:bg-input data-over:rounded-[5px]',
          )}
        >
          { element.content.length > 0 && catalogueEnabled && (
            <Catalogue
              element={element}
              component={component}
              ref={prependCatalogueRef}
              onAppend={onPrepend_}
              onPaste={onPasteBefore_}
              className="relative z-2 inline-flex self-center small"
            />
          ) }

          { element.content?.length > 0 && (
            <div className="col-content flex flex-col gap-4">
              { (element.content as ElementObject[])?.map(
                (item: ElementObject, i: Key) => (
                  <Element
                    depth={depth + 1}
                    key={item.id || i}
                    index={i}
                    parent={element.content as ElementObject[]}
                    element={item}
                    parentComponent={component}
                  />
                )
              ) }
            </div>
          ) }

          { catalogueEnabled && (
            <Catalogue
              ref={appendCatalogueRef}
              element={element}
              component={component}
              onAppend={onAppend_}
              onPaste={onPasteAfter_}
              className={classNames(
                'relative z-2 inline-flex self-center',
                { small: element.content?.length > 0 }
              )}
            />
          )}
        </div>
      </Droppable>

      { canEditContainers && (
        <Tooltip.Simple
          side="left"
          container={floatingsRef?.current || '.oak'}
          text={<Text name="core.tooltips.addColumn">Add column</Text>}
        >
          <a
            className={classNames(
              'divider append flex items-center h-[50px] no-underline',
              'rounded-l-[5px] bg-input text-muted-foreground',
              'dark:text-foreground hover:bg-primary',
              'hover:text-primary-foreground',
            )}
            href="#"
            draggable={false}
            onClick={onAppendCol_}
          >
            <Plus className="size-[18px]" />
          </a>
        </Tooltip.Simple>
      )}

      <div className="size-info absolute bottom-1 left-1">
        { element.size === 'auto' ? (
          <Tooltip.Simple
            text={(
              <Text name="core.tooltips.columnSize.auto">Fits content</Text>
            )}
            side="right"
          >
            <span>
              <FoldHorizontal
                className="block size-5 text-muted-foreground cursor-help"
              />
            </span>
          </Tooltip.Simple>
        ) : Number.isInteger(element.size) ? (
          <span
            className={classNames(
              'block text-xs text-muted-foreground',
              'pointer-events-none select-none',
              'pb-1 pl-2'
            )}
          >
            { element.size }/12
          </span>
        ) : (
          <Tooltip.Simple
            text={(
              <Text name="core.tooltips.columnSize.fluid">
                Fills available space
              </Text>
            )}
            side="right"
          >
            <span>
              <UnfoldHorizontal
                className="block size-5 text-muted-foreground cursor-help"
              />
            </span>
          </Tooltip.Simple>
        ) }
      </div>

      { component && (
        <div
          className={classNames(
            'options absolute top-[5px] right-[5px] flex items-center',
            'gap-0.5',
          )}
        >
          { (
            element.styles?.backgroundColor ||
            element.styles?.backgroundImage
          ) && parent.length <= 6 && (
            <div
              className={classNames(
                'mr-2 rounded-full w-[15px]',
                'h-[15px] bg-no-repeat bg-center bg-cover',
              )}
              style={{
                backgroundColor: element.styles?.backgroundColor,
                ...element.styles?.backgroundImage && {
                  backgroundImage:
                    `url(${element.styles?.backgroundImage.url})`,
                },
              }}
            />
          )}
          { (override?.editable ?? component.editable) && (
            <Editable
              ref={editableRef}
              element={element}
              component={component}
            >
              <Option
                className="edit"
                option={{ icon: <Pencil /> }}
                name={<Text name="core.tooltips.edit">Edit</Text>}
              />
            </Editable>
          ) }

          { (override?.removable ?? component.removable ?? true) && (
            <Option
              className="remove"
              option={{ icon: <X /> }}
              onClick={onRemove_}
              name={<Text name="core.tooltips.remove">Remove</Text>}
            />
          )}
        </div>
      ) }
    </div>
  );
};

Col.displayName = 'Col';

export default Col;
