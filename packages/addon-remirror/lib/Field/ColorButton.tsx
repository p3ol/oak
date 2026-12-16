import { useRef, useState } from 'react';
import {
  type FieldValueMeta,
  ColorField,
  Popover,
  classNames,
} from '@junipero/react';
import { useActive, useChainedCommands, useCommands } from '@remirror/react';

import type { Extensions } from '../types';
import { useRemirrorField } from './context';
import MenuButton, { type MenuButtonProps } from './MenuButton';

const ColorButton = (props: MenuButtonProps) => {
  const { t, container } = useRemirrorField();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const { setTextColor } = useCommands();
  const { textColor } = useActive<Extensions>();
  const chain = useChainedCommands();
  const [opened, setOpened] = useState(false);
  const [color, setColor] = useState('#000000');

  const onValueChange = (value: string, { valid }: FieldValueMeta) => {
    setColor(value);

    if (valid && value) {
      chain.setTextColor(value).run();
    }
  };

  return (
    <Popover.Root open={opened} onOpenChange={setOpened}>
      <Popover.Anchor asChild>
        <span
          ref={anchorRef}
          className={classNames(
            'menu-button-wrapper text-color-field inline-flex items-center',
          )}
        >
          <MenuButton
            enabled={() => setTextColor?.enabled(color)}
            isActive={textColor}
            onClick={() => setOpened(o => !o)}
            className="color-button"
            tooltipText={t('addons.remirror.fields.editor.color', 'Color')}
            { ...props }
          />
        </span>
      </Popover.Anchor>
      <Popover.Content
        container={container}
        className="text-color-menu w-64 p-2! data-[state=open]:animate-none!"
        onInteractOutside={e => {
          if (anchorRef.current?.contains(e.target as Node)) {
            e.preventDefault();
          }
        }}
      >
        <ColorField
          defaultOpen={true}
          container={container}
          value={color}
          onValueChange={onValueChange}
        />
      </Popover.Content>
    </Popover.Root>
  );
};

ColorButton.displayName = 'ColorButton';

export default ColorButton;
