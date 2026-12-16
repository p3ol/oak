import {
  type ComponentPropsWithoutRef,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { defineExtension } from 'lexical';
import { HorizontalRuleExtension } from '@lexical/extension';
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { TablePlugin } from '@lexical/react/LexicalTablePlugin';
import { RichTextExtension } from '@lexical/rich-text';
import { ListItemNode, ListNode } from '@lexical/list';
import { AutoLinkNode, LinkNode } from '@lexical/link';
import { TableCellNode, TableNode, TableRowNode } from '@lexical/table';
import type { FieldContent } from '@oakjs/core';
import { classNames } from '@junipero/react';

import type {
  FieldOptions,
  LexicalFontSize,
  LexicalToolbarItem,
} from '../types';
import { type LexicalFieldContextValue, LexicalFieldContext } from './context';
import { theme } from './theme';
import { $importHtml, htmlConfig } from './html';
import Toolbar, { DEFAULT_FONT_SIZES } from './Toolbar';
import SyncPlugin from './SyncPlugin';
import Cursors, { type FieldCursorItem } from './Cursors';

// Same items as @oakjs/addon-ckeditor5-react's default toolbar
export const DEFAULT_TOOLBAR: LexicalToolbarItem[] = [
  'undo',
  'redo',
  '|',
  'bold',
  'italic',
  'strikethrough',
  'underline',
  'link',
  'fontColor',
  'fontSize',
  'bulletedList',
  'numberedList',
  '|',
  'removeFormat',
  '|',
  'outdent',
  'indent',
  'alignment',
  '|',
  'horizontalLine',
  'blockQuote',
  'insertTable',
];

const NODES = [
  ListNode,
  ListItemNode,
  LinkNode,
  AutoLinkNode,
  TableNode,
  TableRowNode,
  TableCellNode,
];

export interface LexicalFieldProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> {
  /** Html content */
  value?: string;
  /** Toolbar items (see `DEFAULT_TOOLBAR`) */
  toolbar?: LexicalToolbarItem[];
  /** Sizes of the font size menu (see `DEFAULT_FONT_SIZES`) */
  fontSizes?: LexicalFontSize[];
  /** Given by oak builders (translations, dropdowns container...) */
  fieldOptions?: FieldOptions;
  onChange?(field: FieldContent<string>): void;
}

const LexicalField = ({
  className,
  value,
  toolbar = DEFAULT_TOOLBAR,
  fontSizes = DEFAULT_FONT_SIZES,
  fieldOptions,
  onChange,
  ...rest
}: LexicalFieldProps) => {
  const t = fieldOptions?.t;
  const container = fieldOptions?.floatingsRef?.current || undefined;
  const context = useMemo<LexicalFieldContextValue>(() => ({
    t: (key, def) => t?.(key, def) ?? def,
    container,
  }), [t, container]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [cursors, setCursors] = useState<FieldCursorItem[]>([]);

  // The value is only used to create the editor, changes are applied by the
  // sync plugin
  const initialValue = useRef(value);
  const extension = useMemo(() => defineExtension({
    name: '@oakjs/addon-lexical',
    namespace: 'oak-lexical',
    theme,
    nodes: NODES,
    html: htmlConfig,
    dependencies: [RichTextExtension, HorizontalRuleExtension],
    onError: (error: Error) => {
      // eslint-disable-next-line no-console
      console.error('[oak] Lexical field error:', error);
    },
    $initialEditorState: editor => $importHtml(editor, initialValue.current),
  }), []);

  const onChange_ = useCallback((html: string) => {
    onChange?.({ value: html });
  }, [onChange]);

  const onCursorsChange = useCallback((next: FieldCursorItem[]) => {
    setCursors(c => !c.length && !next.length ? c : next);
  }, []);

  return (
    <LexicalFieldContext value={context}>
      <div
        { ...rest }
        ref={containerRef}
        className={classNames(
          'oak-lexical-field relative rounded-md border border-input',
          'bg-background text-foreground transition-[outline-color]',
          'has-[.oak-lexical-editor:focus]:outline-2',
          'has-[.oak-lexical-editor:focus]:-outline-offset-1',
          'has-[.oak-lexical-editor:focus]:outline-ring',
          className,
        )}
      >
        <LexicalExtensionComposer extension={extension} contentEditable={null}>
          <Toolbar items={toolbar} fontSizes={fontSizes} />
          <ContentEditable
            className={classNames(
              'oak-lexical-editor min-h-37.5 rounded-b-[5px] px-3 py-2.5',
              'text-base leading-normal text-foreground outline-none',
              'wrap-break-word',
            )}
          />
          <HistoryPlugin />
          <ListPlugin />
          <LinkPlugin />
          <TablePlugin hasCellMerge={false} hasCellBackgroundColor={false} />
          <SyncPlugin
            value={value}
            onChange={onChange_}
            collaborators={fieldOptions?.collaborators}
            onSelectionChange={fieldOptions?.onSelectionChange}
            containerRef={containerRef}
            onCursorsChange={onCursorsChange}
          />
        </LexicalExtensionComposer>
        <Cursors cursors={cursors} />
      </div>
    </LexicalFieldContext>
  );
};

LexicalField.displayName = 'LexicalField';

export default LexicalField;
