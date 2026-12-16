import { useRef, useState } from 'react';
import {
  $getSelection,
  HISTORY_MERGE_TAG,
  SKIP_DOM_SELECTION_TAG,
} from 'lexical';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $patchStyleText } from '@lexical/selection';
import { ColorField, classNames } from '@junipero/react';

import type { ToolbarState } from './useToolbarState';
import { useLexicalField } from './context';
import {
  type SavedSelection,
  $restoreSelection,
  $saveSelection,
} from './positions';
import ToolbarDropdown, { type ToolbarDropdownRef } from './ToolbarDropdown';
import MenuItem from './MenuItem';
import Icon from './Icon';

const ColorDropdown = ({ state }: { state: ToolbarState }) => {
  const [editor] = useLexicalComposerContext();
  const { t, container } = useLexicalField();
  const dropdownRef = useRef<ToolbarDropdownRef>(null);
  // The color field takes the focus: the selection is restored to apply the
  // color
  const selection = useRef<SavedSelection | null>(null);
  // Changes made while picking a color are undone at once
  const changed = useRef(false);
  const [color, setColor] = useState('');

  const apply = (value: string | null) => {
    editor.update(() => {
      if (selection.current) {
        $restoreSelection(selection.current);
      }

      const current = $getSelection();

      if (current) {
        $patchStyleText(current, { color: value });
      }
    }, {
      tag: changed.current
        ? [HISTORY_MERGE_TAG, SKIP_DOM_SELECTION_TAG]
        : SKIP_DOM_SELECTION_TAG,
    });

    changed.current = true;
  };

  const onToggle = (opened: boolean) => {
    if (opened) {
      selection.current = editor.read($saveSelection);
      changed.current = false;
      setColor(state.color || '#000000');
    }
  };

  return (
    <ToolbarDropdown
      ref={dropdownRef}
      label={t('addons.lexical.fields.editor.fontColor', 'Font color')}
      icon={<Icon name="fontColor" color={state.color || undefined} />}
      active={!!state.color}
      menuClassName={classNames(
        'oak-lexical-color-menu flex w-64 flex-col gap-2 p-1!',
        'data-[state=open]:animate-none!',
      )}
      onToggle={onToggle}
    >
      <MenuItem
        className="oak-lexical-color-reset"
        onClick={() => {
          apply(null);
          dropdownRef.current?.close();
          editor.focus();
        }}
      >
        { t('addons.lexical.fields.editor.removeColor', 'Remove color') }
      </MenuItem>
      <ColorField
        className="oak-lexical-color-field"
        defaultOpen={true}
        container={container}
        value={color}
        onValueChange={(value, { valid }) => {
          setColor(value);

          if (valid && value) {
            apply(value);
          }
        }}
      />
    </ToolbarDropdown>
  );
};

ColorDropdown.displayName = 'ColorDropdown';

export default ColorDropdown;
