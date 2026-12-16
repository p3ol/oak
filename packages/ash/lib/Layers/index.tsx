import {
  type DragEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { ComponentObject } from '@oakjs/core';
import {
  Draggable,
  Droppable,
  classNames,
} from '@junipero/react';
import { ChevronRight, EyeOff } from 'lucide-react';

import type { DragSource, DropTarget } from '../types';
import {
  type TreeContainer,
  type TreeNode,
  getAncestors,
} from '../tree';
import {
  DRAG_DATA_KEY,
  canDrag,
  canDrop,
  commitComponentDrop,
  commitDrop,
  parseDragData,
} from '../dnd';
import { useBuilder, useEditor } from '../hooks';
import { getSelectedNodes } from '../selection';
import {
  getCollaboratorColor,
  getCollaboratorInitial,
  getSelectingCollaborators,
} from '../collaborators';
import Icon from '../Icon';
import Text from '../Text';

const CONTAINER_LABELS: Record<string, [string, string]> = {
  content: ['ash.layers.containers.content', 'Content'],
  seeMore: [
    'core.components.foldable.sectionsTitle.seeMore', 'Label when collapsed',
  ],
  seeLess: [
    'core.components.foldable.sectionsTitle.seeLess', 'Label when expanded',
  ],
};

const INDENT = 12;

const stripHTML = (html: unknown) =>
  typeof html === 'string'
    ? html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ').trim()
    : '';

const useLayerDrop = (getTarget: (after: boolean) => DropTarget | null) => {
  const { builder } = useBuilder();
  const { tree, dragSource, select, selectMany, setDragSource } = useEditor();
  const [position, setPosition] = useState<'before' | 'after' | null>(null);

  const onDragOver = (_: DragEvent, direction: 'before' | 'after') => {
    const target = getTarget(direction === 'after');
    setPosition(
      dragSource && target && canDrop(builder, tree, dragSource, target)
        ? direction : null
    );
  };

  const onDragLeave = () => setPosition(null);

  const onDrop = async (
    data: any,
    direction: 'before' | 'after',
    e: DragEvent,
  ) => {
    e.stopPropagation();
    setPosition(null);
    setDragSource(null);

    const source: DragSource | null = parseDragData(data) || dragSource;
    const target = getTarget(direction === 'after');

    if (!source || !target) {
      return;
    }

    const element = source.type === 'component'
      ? await commitComponentDrop(builder, tree, source.componentId, target)
      : commitDrop(builder, tree, source, target);

    // Moved elements stay selected
    if (source.type === 'element' && (source.ids?.length || 0) > 1) {
      if (element) {
        selectMany(source.ids);
      }
    } else if (element?.id !== undefined) {
      select(String(element.id));
    }
  };

  return { position, onDragOver, onDragLeave, onDrop };
};

const DropLine = ({ position, indent }: {
  position: 'before' | 'after' | null;
  indent: number;
}) => position ? (
  <div
    className={classNames(
      'absolute right-1 h-0.5 bg-ash-accent rounded-full',
      'pointer-events-none z-10',
      position === 'before' ? '-top-px' : '-bottom-px',
    )}
    style={{ left: indent }}
  />
) : null;

declare interface EmptyContainerRowProps {
  container: TreeContainer;
  depth: number;
}

const EmptyContainerRow = ({ container, depth }: EmptyContainerRowProps) => {
  const drop = useLayerDrop(() => ({
    container: container.elements,
    owner: container.owner,
    containerKey: container.key,
    index: 0,
  }));

  return (
    <Droppable
      asChild
      onDrop={drop.onDrop}
      onDragOver={drop.onDragOver}
      onDragLeave={drop.onDragLeave}
    >
      <div
        className={classNames(
          'relative h-7 flex items-center text-xs',
          'text-muted-foreground italic rounded',
          { 'bg-accent': drop.position },
        )}
        style={{ paddingLeft: depth * INDENT + 30 }}
      >
        <Text name="ash.canvas.emptyContainer">Empty</Text>
      </div>
    </Droppable>
  );
};

declare interface ContainerGroupProps {
  container: TreeContainer;
  depth: number;
  labelled: boolean;
  collapsed: Set<string>;
  onToggle: (id: string) => void;
}

const ContainerGroup = ({
  container,
  depth,
  labelled,
  collapsed,
  onToggle,
}: ContainerGroupProps) => {
  const label = CONTAINER_LABELS[container.key];
  const childDepth = labelled ? depth + 1 : depth;

  return (
    <>
      { labelled && (
        <div
          className={classNames(
            'h-6 flex items-center text-[11px] uppercase',
            'tracking-wide text-muted-foreground select-none',
          )}
          style={{ paddingLeft: depth * INDENT + 30 }}
        >
          { label
            ? <Text name={label[0]}>{ label[1] }</Text>
            : container.key }
        </div>
      ) }
      { container.nodes.length === 0 ? (
        <EmptyContainerRow container={container} depth={childDepth} />
      ) : container.nodes.map(child => (
        <Layer
          key={child.id}
          node={child}
          depth={childDepth}
          collapsed={collapsed}
          onToggle={onToggle}
        />
      )) }
    </>
  );
};

declare interface LayerProps {
  node: TreeNode;
  depth: number;
  collapsed: Set<string>;
  onToggle: (id: string) => void;
}

const Layer = ({ node, depth, collapsed, onToggle }: LayerProps) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const { builder } = useBuilder();
  const {
    tree,
    selectedId,
    selectedIds,
    hoveredId,
    collaborators,
    select,
    hover,
    setDragSource,
    isElementDisplayed,
  } = useEditor();
  // Not displayed in the canvas with the previewed states
  const hidden = !isElementDisplayed(node.element);
  const selectingCollaborators = getSelectingCollaborators(
    collaborators, node.id
  );
  const component = builder.getComponent(node.element.type) as ComponentObject;
  const hasChildren = node.containers.length > 0;
  const isCollapsed = collapsed.has(node.id);
  const selected = selectedIds.includes(node.id);
  const draggable = canDrag(builder, node.element);
  const preview = stripHTML(node.element.content);

  const drop = useLayerDrop(after => ({
    container: node.container,
    owner: node.parent,
    containerKey: node.containerKey,
    index: node.index + (after ? 1 : 0),
  }));

  // The last selected element is scrolled into view
  const isPrimary = selectedId === node.id;

  useEffect(() => {
    if (isPrimary) {
      rowRef.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [isPrimary]);

  // Dragging one of several selected elements moves all of them
  const getDragSource = (): DragSource => {
    const ids = selected && selectedIds.length > 1
      ? getSelectedNodes(tree, selectedIds)
        .filter(n => canDrag(builder, n.element))
        .map(n => n.id)
      : [];

    return ids.length > 1
      ? { type: 'element', id: node.id, ids }
      : { type: 'element', id: node.id };
  };

  const onClick = (e: MouseEvent) => {
    // Shift/Cmd/Ctrl + click adds to (or removes from) the selection
    select(node.id, { toggle: e.shiftKey || e.metaKey || e.ctrlKey });
  };

  const onToggle_ = (e: MouseEvent) => {
    e.stopPropagation();
    onToggle(node.id);
  };

  const icon: ReactNode = typeof component?.icon === 'function'
    ? (component.icon as any).bind(null, component)
    : component?.icon || 'help_circle';

  return (
    <>
      <Droppable
        asChild
        onDrop={drop.onDrop}
        onDragOver={drop.onDragOver}
        onDragLeave={drop.onDragLeave}
      >
        <Draggable
          asChild
          disabled={!draggable}
          data={{ [DRAG_DATA_KEY]: getDragSource() }}
          onDragStart={() => setDragSource(getDragSource())}
          onDragEnd={() => setDragSource(null)}
        >
          <div
            ref={rowRef}
            role="treeitem"
            aria-selected={selected}
            aria-expanded={hasChildren ? !isCollapsed : undefined}
            data-hidden={hidden || undefined}
            className={classNames(
              'relative flex items-center gap-1.5 h-7',
              'pr-2 rounded cursor-default select-none',
              'text-[13px] whitespace-nowrap',
              selected
                ? 'bg-accent text-accent-foreground'
                : hoveredId === node.id
                  ? 'bg-muted text-foreground'
                  : 'text-foreground',
              'data-dragged:opacity-40',
            )}
            style={{ paddingLeft: depth * INDENT + 4 }}
            onClick={onClick}
            onMouseEnter={() => hover(node.id)}
            onMouseLeave={() => hover(null)}
          >
            <DropLine position={drop.position} indent={depth * INDENT + 4} />
            <span
              className={classNames(
                'flex items-center justify-center w-4',
                'h-4 flex-none text-muted-foreground',
                { 'cursor-pointer': hasChildren },
              )}
              onClick={hasChildren ? onToggle_ : undefined}
            >
              { hasChildren && (
                <ChevronRight
                  className={classNames(
                    'size-3 flex-none transition-transform duration-100',
                    'hover:text-foreground',
                    { 'rotate-90': !isCollapsed },
                  )}
                />
              ) }
            </span>
            <Icon
              className={classNames(
                'size-4 flex-none',
                selected ? 'text-foreground' : 'text-muted-foreground',
                { 'opacity-50': hidden },
              )}
            >
              { icon }
            </Icon>
            <span
              className={classNames(
                // Its full width when possible (the preview is truncated
                // first), truncated otherwise
                'truncate flex-initial min-w-0',
                { 'opacity-50': hidden },
              )}
            >
              { component
                ? <Text>{ component.name || component.id }</Text>
                : node.element.type }
            </span>
            { preview && (
              <span
                className={classNames(
                  'truncate text-muted-foreground min-w-0',
                  'flex-1',
                  { 'opacity-50': hidden },
                )}
              >
                { preview }
              </span>
            ) }
            { hidden && (
              <span
                className={classNames(
                  'flex flex-none text-muted-foreground',
                  { 'ml-auto': !selectingCollaborators.length },
                )}
                title={builder.getText?.(
                  'ash.layers.hiddenInPreview', 'Hidden in this preview'
                ) || 'Hidden in this preview'}
                data-testid="LayerHidden"
              >
                <EyeOff className="size-3.5" />
              </span>
            ) }
            { selectingCollaborators.length > 0 && (
              <span className="ml-auto flex flex-none -space-x-1 pl-1">
                { selectingCollaborators.map(c => (
                  <span
                    key={c.id}
                    title={c.name}
                    className={classNames(
                      'oak-ash-collaborator-avatar flex items-center',
                      'justify-center w-4 h-4 rounded-full',
                      'text-[9px] font-semibold text-ash-collaborator-foreground',
                      'ring-2 ring-background',
                    )}
                    style={{ background: getCollaboratorColor(c) }}
                  >
                    { getCollaboratorInitial(c) }
                  </span>
                )) }
              </span>
            ) }
          </div>
        </Draggable>
      </Droppable>

      { hasChildren && !isCollapsed && node.containers.map(container => (
        <ContainerGroup
          key={container.key}
          container={container}
          depth={depth + 1}
          labelled={node.containers.length > 1}
          collapsed={collapsed}
          onToggle={onToggle}
        />
      )) }
    </>
  );
};

const Layers = () => {
  const { tree, selectedId } = useEditor();
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());

  const onToggle = useCallback((id: string) => {
    setCollapsed(c => {
      const next = new Set(c);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }, []);

  // Reveal the selected element
  useEffect(() => {
    if (!selectedId) {
      return;
    }

    const ancestors = getAncestors(tree, selectedId);

    if (ancestors.some(a => collapsed.has(a.id))) {
      setCollapsed(c => {
        const next = new Set(c);
        ancestors.forEach(a => next.delete(a.id));

        return next;
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, tree]);

  return (
    <div role="tree" className="flex flex-col p-2 min-w-0">
      <ContainerGroup
        container={tree.root}
        depth={0}
        labelled={false}
        collapsed={collapsed}
        onToggle={onToggle}
      />
    </div>
  );
};

Layers.displayName = 'Layers';

export default Layers;
