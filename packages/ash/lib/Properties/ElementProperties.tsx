import { type Key, useMemo } from 'react';
import type {
  ComponentObject,
  ComponentOverride,
  ComponentSettingsFieldObject,
  ComponentSettingsFormObject,
  ComponentSettingsTabObject,
  ElementObject,
  FieldObject,
  SettingOverrideObject,
} from '@oakjs/core';
import { IconButton, Tooltip, classNames, exists } from '@junipero/react';
import { ClipboardCopy, Copy, X } from 'lucide-react';

import { useBuilder, useEditor } from '../hooks';
import { copyToClipboard } from '../utils';
import { getAncestors } from '../tree';
import { useElementDraft } from './useElementDraft';
import Icon from '../Icon';
import Text from '../Text';
import Tab from './Tab';
import PropertiesTabs from './PropertiesTabs';

export declare interface ElementPropertiesProps {
  element: ElementObject;
}

export const ActionButton = ({
  icon,
  title,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  title: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) => {
  const { floatingsRef } = useBuilder();

  return (
    <Tooltip.Simple
      text={title}
      container={floatingsRef?.current}
      side="bottom"
    >
      <IconButton
        variant="ghost"
        onClick={onClick}
        className={classNames(
          'text-muted-foreground!',
          danger ? 'hover:text-danger!' : 'hover:text-foreground!',
        )}
      >
        { icon }
      </IconButton>
    </Tooltip.Simple>
  );
};

const ElementProperties = ({ element }: ElementPropertiesProps) => {
  const { builder, addons } = useBuilder();
  const { tree, select } = useEditor();
  const node = tree.nodes.get(String(element.id));

  const component = useMemo(() => (
    builder.getComponent(element.type) as ComponentObject
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [builder, element.type, addons]);
  const override = useMemo(() => (
    builder.getOverride('component', element.type) as ComponentOverride
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [builder, element.type, addons]);

  const {
    draft,
    onSettingChange,
    onSettingCustomChange,
    onUpdate,
  } = useElementDraft(builder, element, component);

  const editable = (override?.editable ?? component?.editable) !== false;
  const removable = (override?.removable ?? component?.removable) !== false;
  const duplicable = override?.duplicable ?? component?.duplicable;
  const copyable = override?.copyable ?? component?.copyable;

  const onRemove = () => {
    select(node?.parent ? String(node.parent.id) : null);
    builder.removeElement(element.id, { parent: node?.container });
  };

  const onDuplicate = () => {
    const duplicated = builder.duplicateElement(element, {
      parent: node?.container,
    });

    if (duplicated) {
      select(String(duplicated.id));
    }
  };

  const onCopy = () => {
    copyToClipboard(JSON.stringify(element));
  };

  const tabs = useMemo(() => {
    if (!component || !draft) {
      return [];
    }

    const available: (ComponentSettingsTabObject | ComponentSettingsFormObject)[] =
      builder.getAvailableSettings();

    return available
      .concat(
        (component.settings?.fields || [])
          .filter((f: FieldObject) => f.type === 'tab' && !exists(f.tab)) as
          ComponentSettingsTabObject[]
      )
      .sort((
        a: ComponentSettingsTabObject,
        b: ComponentSettingsTabObject,
      ) => (b.priority || 0) - (a.priority || 0))
      .filter((tab: ComponentSettingsTabObject) => {
        const tabOverride = builder.getOverride(
          'setting', element.type, { setting: { key: tab.id } }
        ) as SettingOverrideObject;
        const condition = tabOverride?.condition || tab.condition;

        return tab.type === 'tab' && !exists(tab.tab) && (
          !condition || condition(draft, { component, builder })
        );
      })
      .map((tab: ComponentSettingsTabObject, t: number) => {
        const subtabs = (
          builder.getAvailableSettings() as ComponentSettingsTabObject[]
        ).filter(s => s.type === 'tab' && s.tab === tab.id);

        return {
          title: <Text>{ tab.title }</Text>,
          content: (
            <Tab
              key={(tab.id || t) as Key}
              tab={tab as ComponentSettingsTabObject | ComponentSettingsFieldObject}
              component={component}
              element={draft}
              overrides={override}
              subtabs={subtabs.length > 0 ? subtabs : undefined}
              onUpdate={onUpdate}
              onSettingChange={onSettingChange}
              onSettingCustomChange={onSettingCustomChange}
            />
          ),
        };
      });
  // Draft is mutated in place, we need to recompute tabs on every render
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [builder, component, override, draft, JSON.stringify(draft)]);

  const ancestors = useMemo(() => (
    getAncestors(tree, String(element.id))
  ), [tree, element.id]);

  return (
    <div className="flex flex-col min-h-0 flex-auto">
      <div
        className={classNames(
          'flex flex-col gap-1 px-4 py-3',
          'border-b border-border',
        )}
      >
        { ancestors.length > 0 && (
          <div
            className={classNames(
              'flex items-center flex-wrap gap-1',
              'text-xs text-muted-foreground',
            )}
          >
            { ancestors.map(a => (
              <span key={a.id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => select(a.id)}
                  className={classNames(
                    'border-0 bg-transparent p-0 text-xs',
                    'text-muted-foreground cursor-pointer hover:text-foreground',
                  )}
                >
                  <Text>
                    { builder.getComponent(a.element.type)?.name || a.element.type }
                  </Text>
                </button>
                <span>/</span>
              </span>
            )) }
          </div>
        ) }
        <div className="flex items-center gap-2">
          <Icon className="size-5 text-foreground">
            { typeof component?.icon === 'function'
              ? (component.icon as any).bind(null, component)
              : component?.icon || 'help_circle' }
          </Icon>
          <h3
            className={classNames(
              'm-0 flex-auto text-sm font-semibold',
              'truncate text-foreground',
            )}
          >
            { component?.settings?.title ? (
              <Text>{ component.settings.title }</Text>
            ) : component ? (
              <Text>{ component.name }</Text>
            ) : (
              <Text name="core.components.unknown">Unknown</Text>
            ) }
          </h3>
          <div className="flex items-center">
            { copyable && (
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
      </div>

      <div className="flex-auto overflow-y-auto min-h-0">
        { editable && tabs.length > 0 ? (
          <PropertiesTabs
            key={String(element.id)}
            tabs={tabs}
          />
        ) : (
          <p className="px-4 py-6 m-0 text-sm text-muted-foreground">
            <Text name="ash.properties.notEditable">
              This element has no editable properties.
            </Text>
          </p>
        ) }
      </div>
    </div>
  );
};

ElementProperties.displayName = 'ElementProperties';

export default ElementProperties;
