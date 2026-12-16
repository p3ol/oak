import type {
  ComponentObject,
  ComponentOverride,
  ElementObject,
} from '@oakjs/core';
import {
  type MouseEvent,
  type RefObject,
  type ComponentPropsWithoutRef,
  useImperativeHandle,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Tabs,
  classNames,
  mockState,
  ensureNode,
} from '@junipero/react';
import { slideInDownMenu } from '@junipero/transitions';
import { ClipboardPaste, Plus } from 'lucide-react';
import {
  type UseFloatingOptions,
  type Boundary,
  useFloating,
  useInteractions,
  useClick,
  useDismiss,
  offset,
  shift,
  flip,
  autoUpdate,
} from '@floating-ui/react';

import type { OakRef } from '../types';
import { useBuilder } from '../hooks';
import Icon from '../Icon';
import Text from '../Text';

export declare interface CatalogueRef extends OakRef {
  open: () => void;
  close: () => void;
  toggle: () => void;
  opened: boolean;
  innerRef: RefObject<HTMLDivElement>;
}

export declare interface CatalogueProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'onToggle'> {
  ref?: RefObject<CatalogueRef>;
  component?: ComponentObject;
  element?: ElementObject;
  placement?: string;
  floatingOptions?: UseFloatingOptions & {
    boundary?: Boundary;
  };
  onToggle?(props: { opened: boolean }): void;
  onAppend?(component: ComponentObject): void;
  onPaste?(clipboardData: ElementObject): void;
}

export declare interface CatalogueState {
  opened: boolean;
  clipboard?: ElementObject;
}

const Catalogue = ({
  ref,
  component,
  element,
  className,
  placement = 'bottom',
  floatingOptions,
  onToggle,
  onAppend,
  onPaste,
  ...rest
}: CatalogueProps) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const { builder, floatingsRef, addons } = useBuilder();
  const override = useMemo(() => (
    builder.getOverride('component', component?.id) as ComponentOverride
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [builder, component, addons]);
  const [state, dispatch] = useReducer(mockState<CatalogueState>, {
    opened: false,
    clipboard: null,
  });
  const { x, y, refs, strategy, context } = useFloating({
    open: state.opened,
    onOpenChange: o => o ? open() : close(),
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(16),
      flip({
        boundary: floatingOptions?.boundary ||
          floatingOptions?.elements?.reference,
      }),
      shift({
        boundary: floatingOptions?.boundary ||
          floatingOptions?.elements?.reference,
      }),
    ],
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context),
    useDismiss(context),
  ]);

  useImperativeHandle(ref, () => ({
    open,
    close,
    toggle,
    opened: state.opened,
    isOak: true,
    innerRef,
  }));

  const open = () => {
    dispatch({ opened: true });
    onToggle?.({ opened: true });

    checkClipboard();
  };

  const canPaste = (): boolean => {
    const elements: ElementObject[] = [].concat(state.clipboard || []);

    return elements.length > 0 && elements.every(e => (
      !component?.disallow?.includes(e.type) &&
      !override?.disallow?.includes(e.type)
    ));
  };

  const checkClipboard = async () => {
    let clipboard;

    try {
      const element = JSON.parse(
        await globalThis.navigator.clipboard.readText()
      );

      if (Array.isArray(element)) {
        clipboard = element.filter(e => builder.getComponent(e.type));
      } else if (builder.getComponent(element.type)) {
        clipboard = element;
      }
    } catch {}

    dispatch({ clipboard });
  };

  const close = () => {
    dispatch({ opened: false, clipboard: null });
    onToggle?.({ opened: false });
  };

  const toggle = () => {
    if (state.opened) {
      close();
    } else {
      open();
    }
  };

  const onAppend_ = (
    component: ComponentObject,
    e: MouseEvent<HTMLAnchorElement>,
  ) => {
    e?.preventDefault();
    onAppend?.(component);
  };

  const availableGroups = useMemo(() => (
    builder.getAvailableComponents()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [builder, addons]);

  const groups = useMemo(() => (
    availableGroups
      .filter(g =>
        g.usable !== false &&
        (builder?.getOverride('component', g.id) as ComponentOverride)
          ?.usable !== false
      )
      .map(g => ({
        ...g,
        components: g.components.filter((c: ComponentObject) => (
          c.usable !== false &&
          (builder?.getOverride('component', c.id) as ComponentOverride)
            ?.usable !== false &&
          (!component?.disallow?.includes(c.id)) &&
          (!override?.disallow?.includes(c.id))
        )),
      }))
      .filter(g => g.components.length)
  ), [availableGroups, component, builder, override]);

  return (
    <div
      { ...rest }
      ref={innerRef}
      className={classNames(
        'catalogue',
        { opened: state.opened },
        className,
      )}
    >
      <a
        ref={refs.setReference}
        className={classNames(
          'handle inline-flex items-center justify-center size-10',
          'rounded-full cursor-pointer no-underline transition-transform',
          'duration-100 ease-in-out hover:bg-primary-hover',
          'hover:text-primary-foreground [.small>&]:size-5',
          state.opened
            ? 'rotate-45 bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground',
        )}
        draggable={false}
        { ...getReferenceProps() }
      >
        <Plus className="size-7 [.small_&]:size-4" />
      </a>

      { floatingsRef?.current && createPortal(slideInDownMenu((
        <div
          ref={refs.setFloating}
          className={classNames(
            'catalogue-menu z-50 w-[400px] min-h-[100px] text-left rounded-xl',
            'border border-border bg-popover shadow-popover',
          )}
          data-elementid={element?.id}
          style={{
            position: strategy,
            top: y ?? 0,
            left: x ?? 0,
          }}
          data-placement={placement}
          { ...getFloatingProps() }
        >
          <div className="groups">
            <Tabs.Root
              className={classNames(
                '[&>[data-slot=tabs-list]]:px-2.5',
                '[&>[data-slot=tabs-list]]:overflow-x-auto',
                '[&>[data-slot=tabs-list]]:overflow-y-hidden',
                '[&>[data-slot=tabs-content]]:px-2.5',
                '[&>[data-slot=tabs-content]]:pb-2.5',
              )}
              tabs={groups.map(group => ({
                title: <Text>{ group.name }</Text>,
                content: (
                  <div className="components grid grid-cols-2 gap-2">
                    { group.components.map((component: ComponentObject) => (
                      <a
                        key={component.id}
                        href="#"
                        draggable={false}
                        onClick={onAppend_.bind(null, component)}
                        className={classNames(
                          'component group',
                          'component-' + component.id,
                          'flex items-center px-2 py-1 gap-2 text-sm',
                          'rounded-[4px] no-underline bg-muted text-foreground',
                          'hover:bg-primary hover:text-primary-foreground',
                        )}
                      >
                        <Icon
                          className={classNames(
                            'size-6 text-primary',
                            'group-hover:text-primary-foreground',
                          )}
                        >
                          { typeof component.icon === 'function'
                            ? component.icon.bind(null, component)
                            : component.icon }
                        </Icon>
                        <span className="name truncate">
                          <Text>{ component.name as string }</Text>
                        </span>
                      </a>
                    )) }
                  </div>
                ),
              }))}
            />

            { canPaste() && (
              <a
                onClick={onPaste?.bind(null, state.clipboard)}
                className={classNames(
                  'clipboard group flex items-center justify-center gap-2',
                  'px-2 py-2.5 text-sm rounded-b-[5px] cursor-pointer',
                  'bg-muted text-foreground hover:bg-primary',
                  'hover:text-primary-foreground',
                )}
              >
                <ClipboardPaste
                  className={classNames(
                    'size-6 text-primary',
                    'group-hover:text-primary-foreground',
                  )}
                />
                <Text name="core.pasteFromClipboard">
                  Paste from clipboard
                </Text>
              </a>
            ) }
          </div>
        </div>
      ),
      { opened: state.opened }), ensureNode(floatingsRef?.current)) }
    </div>
  );
};

Catalogue.displayName = 'Catalogue';

export default Catalogue;
