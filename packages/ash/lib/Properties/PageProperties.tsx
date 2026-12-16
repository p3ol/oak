import { type Key, useCallback, useMemo } from 'react';
import type {
  ComponentSettingsFieldObject,
  FieldContent,
  ElementObject,
  FieldObject,
  FieldOverride,
  FieldOverrideObject,
  SettingOverride,
} from '@oakjs/core';
import {
  type TextFieldValue,
  Field,
  TextField,
  classNames,
  cloneDeep,
} from '@junipero/react';

import type { PagePreset } from '../types';
import { useBuilder, useEditor } from '../hooks';
import Text from '../Text';
import { PAGE_COMPONENT } from '../previews';
import { getFieldPriority, sortFields, withOverrideFields } from './fields';
import Setting from './Setting';
import SettingsGroup from './SettingsGroup';
import PropertiesTabs from './PropertiesTabs';

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h4
    className={classNames(
      'm-0 px-4 text-[11px] uppercase tracking-wide',
      'text-muted-foreground font-medium',
    )}
  >
    { children }
  </h4>
);

/**
 * Background of the page settings groups' content, when open
 */
const GROUP_CONTENT_CLASS_NAME = 'bg-background';

export const DEFAULT_PAGE_PRESETS: PagePreset[] = [
  { id: 'desktop', name: t => t('ash.page.presets.desktop', 'Desktop'), width: 1280 },
  { id: 'laptop', name: t => t('ash.page.presets.laptop', 'Laptop'), width: 1024 },
  { id: 'tablet', name: t => t('ash.page.presets.tablet', 'Tablet'), width: 768 },
  { id: 'mobile', name: t => t('ash.page.presets.mobile', 'Mobile'), width: 375 },
];

export declare interface PagePropertiesProps {
  presets?: PagePreset[];
}

const PageProperties = ({
  presets = DEFAULT_PAGE_PRESETS,
}: PagePropertiesProps) => {
  const { builder, addons, pageTitle, pageDescription } = useBuilder();
  const {
    pageWidth,
    pageWidthFixed,
    setPageWidth,
    previewModes,
    previewMode,
    setPreviewMode,
    previewSettings,
    previewValue,
    setPreviewValue,
    pageSettings,
    pageValue,
    setPageValue,
    tree,
  } = useEditor();

  const element = useMemo<ElementObject>(() => ({
    ...pageValue,
    type: 'page',
  }), [pageValue]);

  const toValue = (elmt: ElementObject) => {
    const { type: _, ...value } = elmt;

    return value;
  };

  const onSettingChange = useCallback((name: string, field: FieldContent) => {
    const next = cloneDeep(element);
    builder.setElementSettings(next, name, field?.checked ?? field?.value);
    setPageValue(toValue(next));
  }, [builder, element, setPageValue]);

  const onSettingCustomChange = useCallback((
    name: string,
    renderer: FieldOverride | FieldObject | FieldOverrideObject,
    field: FieldContent,
  ) => {
    const next = cloneDeep(element);
    Object.assign(next, (renderer as any).onChange(name, field, next));
    setPageValue(toValue(next));
  }, [element, setPageValue]);

  const onUpdate = useCallback((elmt: ElementObject) => {
    setPageValue(toValue(elmt));
  }, [setPageValue]);

  // Same rules as elements settings: component overrides targeting `page` can
  // add fields, and overrides can change their priority
  const settings = useMemo(() => sortFields(
    builder, 'page', withOverrideFields(builder, 'page', pageSettings)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [builder, pageSettings, addons]);

  // Settings of type `tab` are displayed in their own tab, next to a
  // "Settings" tab containing the other ones
  const fields = settings.filter(setting => setting.type !== 'tab');
  const tabs = settings.filter(setting => {
    if (setting.type !== 'tab') {
      return false;
    }

    const override = builder.getOverride(
      'setting', 'page', { setting }
    ) as SettingOverride;
    const condition = override?.condition || setting.condition;

    return !condition || condition(element, { component: PAGE_COMPONENT, builder });
  });

  // Preview settings are edited the same way, but their values are never
  // saved
  const previewElement = useMemo<ElementObject>(() => ({
    ...previewValue,
    type: 'page',
  }), [previewValue]);

  const onPreviewSettingChange = useCallback((
    name: string,
    field: FieldContent,
  ) => {
    const next = cloneDeep(previewElement);
    builder.setElementSettings(next, name, field?.checked ?? field?.value);
    setPreviewValue(toValue(next));
  }, [builder, previewElement, setPreviewValue]);

  const onPreviewSettingCustomChange = useCallback((
    name: string,
    renderer: FieldOverride | FieldObject | FieldOverrideObject,
    field: FieldContent,
  ) => {
    const next = cloneDeep(previewElement);
    Object.assign(next, (renderer as any).onChange(name, field, next));
    setPreviewValue(toValue(next));
  }, [previewElement, setPreviewValue]);

  const onPreviewUpdate = useCallback((elmt: ElementObject) => {
    setPreviewValue(toValue(elmt));
  }, [setPreviewValue]);

  // Below the native preview settings (screen size...) by default, above them
  // with a priority > 0 (native settings having a priority of 0)
  const [previewSettingsAbove, previewSettingsBelow] = useMemo(() => {
    const sorted = sortFields(
      builder, 'page', previewSettings as ComponentSettingsFieldObject[],
    );
    const isAbove = (setting: ComponentSettingsFieldObject) =>
      getFieldPriority(builder, 'page', setting) > 0;

    return [
      sorted.filter(setting => isAbove(setting)),
      sorted.filter(setting => !isAbove(setting)),
    ];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [builder, previewSettings, addons]);

  const renderSettings = (
    list: ComponentSettingsFieldObject[],
    { preview = false }: { preview?: boolean } = {},
  ) => list.map((setting, i) => {
    const props = preview ? {
      element: previewElement,
      onSettingChange: onPreviewSettingChange,
      onSettingCustomChange: onPreviewSettingCustomChange,
    } : {
      element,
      onSettingChange,
      onSettingCustomChange,
    };

    return setting.type === 'group' ? (
      <SettingsGroup
        key={(setting.key || i) as Key}
        bordered={false}
        contentClassName={GROUP_CONTENT_CLASS_NAME}
        setting={setting}
        component={PAGE_COMPONENT}
        onUpdate={preview ? onPreviewUpdate : onUpdate}
        { ...props }
      />
    ) : (
      <Setting
        key={(setting.key || i) as Key}
        setting={setting}
        component={PAGE_COMPONENT}
        { ...props }
      />
    );
  });

  const onWidthChange = (value: TextFieldValue) => {
    const width = parseInt(String(value), 10);

    if (Number.isFinite(width) && width >= 200 && width <= 4000) {
      setPageWidth(width);
    }
  };

  return (
    <div className="flex flex-col min-h-0 flex-auto">
      <div
        className={classNames(
          'flex-none px-4 py-3 border-b border-border',
        )}
      >
        <h3 className="m-0 text-sm font-semibold text-foreground">
          { pageTitle ?? <Text name="ash.page.title">Page</Text> }
        </h3>
        { pageDescription !== null && (
          <p className="m-0 mt-1 text-xs text-muted-foreground">
            { pageDescription ?? (
              <>
                { tree.nodes.size }{ ' ' }
                <Text name="ash.page.elements">element(s)</Text>
              </>
            ) }
          </p>
        ) }
      </div>
      <div className="oak-ash-page-properties flex-auto min-h-0 overflow-y-auto">
        { tabs.length > 0 ? (
          <div
            className={classNames(
              'oak-ash-page-settings border-b border-border',
            )}
          >
            <PropertiesTabs
              tabs={[
                ...fields.length > 0 ? [{
                  title: <Text name="ash.page.settings">Settings</Text>,
                  content: (
                    <div className="flex flex-col gap-4 py-4">
                      { renderSettings(fields) }
                    </div>
                  ),
                }] : [],
                ...tabs.map((tab, i) => ({
                  title: <Text>{ tab.title ?? tab.label }</Text>,
                  content: (
                    <div
                      key={(tab.key || i) as Key}
                      className="flex flex-col gap-4 py-4"
                    >
                      { renderSettings(sortFields(
                        builder,
                        'page',
                        (tab.fields || []) as ComponentSettingsFieldObject[],
                      )) }
                    </div>
                  ),
                })),
              ]}
            />
          </div>
        ) : fields.length > 0 && (
          <div
            className={classNames(
              'oak-ash-page-settings flex flex-col gap-4 py-4',
              'border-b border-border',
            )}
          >
            <SectionTitle>
              <Text name="ash.page.settings">Settings</Text>
            </SectionTitle>
            { renderSettings(fields) }
          </div>
        ) }
        <div className="flex flex-col gap-4 py-4">
          <SectionTitle>
            <Text name="ash.preview.title">Preview</Text>
          </SectionTitle>
          { previewSettingsAbove.length > 0 && (
            <div
              className={classNames(
                'oak-ash-preview-settings oak-ash-preview-settings-above',
                'flex flex-col gap-4',
              )}
            >
              { renderSettings(previewSettingsAbove, { preview: true }) }
            </div>
          ) }
          <div className="flex flex-col gap-4 px-4">
            { previewModes.length > 1 && (
              <div className="field">
                <Field.Root>
                  <Field.Label>
                    <Text name="ash.preview.mode">Display</Text>
                  </Field.Label>
                  <div className="grid grid-cols-2 gap-2">
                    { previewModes.map(mode => (
                      <button
                        key={mode.id}
                        type="button"
                        aria-pressed={previewMode.id === mode.id}
                        onClick={() => setPreviewMode(mode.id)}
                        className={classNames(
                          'flex items-center gap-2 px-3 py-2',
                          'rounded border cursor-pointer text-left',
                          'text-xs',
                          previewMode.id === mode.id
                            ? 'border-ring bg-accent ' +
                            'text-accent-foreground'
                            : 'border-border bg-background text-foreground ' +
                            'hover:border-muted-foreground',
                        )}
                      >
                        { mode.icon && (
                          <span
                            className={classNames(
                              'flex-none flex',
                              previewMode.id === mode.id
                                ? 'text-foreground' : 'text-muted-foreground',
                            )}
                          >
                            { mode.icon }
                          </span>
                        ) }
                        <span className="min-w-0">
                          <Text>{ mode.name }</Text>
                        </span>
                      </button>
                    )) }
                  </div>
                </Field.Root>
              </div>
            ) }
            { !pageWidthFixed && (
              <>
                <div className="field">
                  <Field.Root>
                    <Field.Label>
                      <Text name="ash.page.preview">Screen size</Text>
                    </Field.Label>
                    <div className="grid grid-cols-2 gap-2">
                      { presets.map(preset => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setPageWidth(preset.width)}
                          className={classNames(
                            'flex flex-col items-start gap-0.5',
                            'px-3 py-2 rounded border cursor-pointer',
                            'text-left bg-background',
                            pageWidth === preset.width
                              ? 'border-ring bg-accent'
                              : 'border-border hover:border-muted-foreground',
                          )}
                        >
                          <span className="text-sm text-foreground">
                            <Text>{ preset.name }</Text>
                          </span>
                          <span className="text-xs text-muted-foreground">
                            { preset.width }px
                          </span>
                        </button>
                      )) }
                    </div>
                  </Field.Root>
                </div>
                <div className="field">
                  <Field.Root>
                    <Field.Label>
                      <Text name="ash.page.width">Width (px)</Text>
                    </Field.Label>
                    <TextField.Root
                      key={pageWidth}
                      type="number"
                      defaultValue={pageWidth}
                      onValueChange={onWidthChange}
                    />
                  </Field.Root>
                </div>
                <p className="m-0 text-xs text-muted-foreground">
                  <Text name="ash.preview.help">
                    Responsive settings are applied based on the page width, so
                    you can check how your content behaves on every screen size.
                  </Text>
                </p>
              </>
            ) }
          </div>
          { previewSettingsBelow.length > 0 && (
            <div
              className={classNames(
                'oak-ash-preview-settings oak-ash-preview-settings-below',
                'flex flex-col gap-4',
              )}
            >
              { renderSettings(previewSettingsBelow, { preview: true }) }
            </div>
          ) }
        </div>
      </div>
    </div>
  );
};

PageProperties.displayName = 'PageProperties';

export default PageProperties;
