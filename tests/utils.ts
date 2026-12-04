import { defineExtension } from 'lexical';
import {
  HorizontalRuleExtension,
  buildEditorFromExtensions,
} from '@lexical/extension';
import { RichTextExtension } from '@lexical/rich-text';
import { ListItemNode, ListNode } from '@lexical/list';
import { AutoLinkNode, LinkNode } from '@lexical/link';
import { TableCellNode, TableNode, TableRowNode } from '@lexical/table';

import { theme } from '../packages/addon-lexical/lib/Field/theme';
import {
  $importHtml,
  htmlConfig,
} from '../packages/addon-lexical/lib/Field/html';

export const createLexicalTestEditor = (html = '') => {
  const editor = buildEditorFromExtensions(defineExtension({
    name: 'test',
    namespace: 'test',
    theme,
    nodes: [
      ListNode, ListItemNode, LinkNode, AutoLinkNode,
      TableNode, TableRowNode, TableCellNode,
    ],
    html: htmlConfig,
    dependencies: [RichTextExtension, HorizontalRuleExtension],
    onError: e => { throw e; },
  }));

  editor.update(() => $importHtml(editor, html), { discrete: true });

  return editor;
};
