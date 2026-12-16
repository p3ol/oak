import type { ComponentObject } from '@oakjs/core';
import { classNames } from '@junipero/react';
import { ClipboardCopy, Copy, X } from 'lucide-react';

import { useBuilder, useEditor } from '../hooks';
import { serializeElements } from '../clipboard';
import {
  canElement,
  duplicateElements,
  getSelectedNodes,
  getSelectionAfterRemoval,
  removeElements,
} from '../selection';
import { copyToClipboard } from '../utils';
import Icon from '../Icon';
import Text from '../Text';
import { ActionButton } from './ElementProperties';

/**
 * Displayed instead of the element properties when several elements are
 * selected: actions applying to all of them, and the selected elements
 */
const MultipleProperties = () => {
  const { builder } = useBuilder();
  const { tree, selectedIds, select, selectMany } = useEditor();
  const nodes = getSelectedNodes(tree, selectedIds);
  const selectedNodes = selectedIds
    .map(id => tree.nodes.get(id))
    .filter(Boolean);

  const copyable = nodes.filter(n => canElement(builder, n.element, 'copyable'));
  const duplicable = nodes
    .some(n => canElement(builder, n.element, 'duplicable'));
  const removable = nodes
    .some(n => canElement(builder, n.element, 'removable'));

  const onCopy = () => {
    copyToClipboard(serializeElements(copyable.map(n => n.element)));
  };

  const onDuplicate = () => {
    const duplicates = duplicateElements(builder, nodes);

    if (duplicates.length) {
      selectMany(duplicates.map(e => String(e.id)));
    }
  };

  const onRemove = () => {
    const removed = removeElements(builder, nodes);

    if (removed.length) {
      const next = getSelectionAfterRemoval(removed);
      selectMany(next ? [next] : []);
    }
  };

  return (
    <div
      className="oak-ash-multiple-properties flex flex-col min-h-0 flex-auto"
    >
      <div
        className={classNames(
          'flex items-center gap-2 px-4 py-3',
          'border-b border-border',
        )}
      >
        <h3
          className={classNames(
            'm-0 flex-auto text-sm font-semibold',
            'truncate text-foreground',
          )}
          data-testid="SelectionCount"
        >
          { selectedIds.length }{ ' ' }
          <Text name="ash.properties.selectedElements">
            elements selected
          </Text>
        </h3>
        <div className="flex items-center">
          { copyable.length > 0 && (
            <ActionButton
              icon={<ClipboardCopy />}
              onClick={onCopy}
              title={<Text name="core.tooltips.copy">Copy</Text>}
            />
          ) }
          { duplicable && (
            <ActionButton
              icon={<Copy />}
              onClick={onDuplicate}
              title={<Text name="core.tooltips.duplicate">Duplicate</Text>}
            />
          ) }
          { removable && (
            <ActionButton
              danger
              icon={<X />}
              onClick={onRemove}
              title={<Text name="core.tooltips.remove">Remove</Text>}
            />
          ) }
        </div>
      </div>

      <div className="flex-auto overflow-y-auto min-h-0 py-2">
        { selectedNodes.map(node => {
          const component = builder
            .getComponent(node.element.type) as ComponentObject;

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => select(node.id)}
              className={classNames(
                'flex items-center gap-2 w-full px-4',
                'py-1.5 border-0 bg-transparent text-left',
                'text-[13px] text-foreground cursor-pointer',
                'hover:bg-muted',
              )}
            >
              <Icon className="size-4 text-muted-foreground">
                { typeof component?.icon === 'function'
                  ? (component.icon as any).bind(null, component)
                  : component?.icon || 'help_circle' }
              </Icon>
              <span className="truncate">
                { component
                  ? <Text>{ component.name || component.id }</Text>
                  : node.element.type }
              </span>
            </button>
          );
        }) }
      </div>

      <div className="flex-none px-4 py-3 border-t border-border">
        <button
          type="button"
          onClick={() => select(null)}
          className={classNames(
            'border-0 bg-transparent p-0 text-xs',
            'text-muted-foreground cursor-pointer hover:text-foreground',
          )}
        >
          <Text name="ash.properties.clearSelection">Clear selection</Text>
        </button>
      </div>
    </div>
  );
};

MultipleProperties.displayName = 'MultipleProperties';

export default MultipleProperties;
