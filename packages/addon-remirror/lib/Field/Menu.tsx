import {
  Baseline,
  Bold,
  Italic,
  Link,
  Minus,
  Plus,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  Underline,
} from 'lucide-react';
import {
  useActive,
  useChainedCommands,
  useCommands,
  useHelpers,
} from '@remirror/react';
import { classNames } from '@junipero/react';

import type { Extensions } from '../types';
import MenuButton from './MenuButton';
import LinkButton from './LinkButton';
import ColorButton from './ColorButton';
import { useRemirrorField } from './context';

const Menu = () => {
  const { t } = useRemirrorField();
  const chain = useChainedCommands();
  const {
    toggleBold,
    toggleItalic,
    toggleUnderline,
    increaseFontSize,
    decreaseFontSize,
    leftAlign,
    centerAlign,
    rightAlign,
    justifyAlign,
  } = useCommands<Extensions>();
  const { getFontSizeForSelection } = useHelpers();
  const { bold, italic, underline, paragraph } = useActive();

  const fontSize = () => {
    const [size] = getFontSizeForSelection() || [];

    if (Array.isArray(size)) {
      return size[0];
    } else if (typeof size === 'string') {
      return ('' + size).replace('px', '');
    }

    return 16;
  };

  return (
    <div
      className={classNames(
        'menu flex flex-wrap items-stretch gap-1 rounded-t-[5px] border-b',
        'border-border bg-muted p-1',
      )}
    >
      <MenuButton
        enabled={toggleBold?.enabled}
        isActive={bold}
        tooltipText={t('addons.remirror.fields.editor.bold', 'Bold')}
        onClick={() => chain.toggleBold().focus().run()}
        className="bold"
      >
        <Bold />
      </MenuButton>
      <MenuButton
        enabled={toggleItalic?.enabled}
        isActive={italic}
        tooltipText={t('addons.remirror.fields.editor.italic', 'Italic')}
        onClick={() => chain.toggleItalic().focus().run()}
        className="italic"
      >
        <Italic />
      </MenuButton>
      <MenuButton
        enabled={toggleUnderline?.enabled}
        isActive={underline}
        tooltipText={t('addons.remirror.fields.editor.underline', 'Underline')}
        onClick={() => chain.toggleUnderline().focus().run()}
        className="underline"
      >
        <Underline />
      </MenuButton>
      <LinkButton>
        <Link />
      </LinkButton>
      <ColorButton>
        <Baseline />
      </ColorButton>
      <div className="font-size flex items-center gap-1 px-1">
        <MenuButton
          enabled={decreaseFontSize?.enabled}
          isActive={() => false}
          tooltipText={t(
            'addons.remirror.fields.editor.decreaseSize', 'Decrease size'
          )}
          onClick={() => chain.decreaseFontSize().focus().run()}
        >
          <Minus />
        </MenuButton>
        <div className="font-size-value text-small text-muted-foreground">
          { fontSize() }
        </div>
        <MenuButton
          enabled={increaseFontSize?.enabled}
          isActive={() => false}
          tooltipText={t(
            'addons.remirror.fields.editor.increaseSize', 'Increase size'
          )}
          onClick={() => chain.increaseFontSize().focus().run()}
        >
          <Plus />
        </MenuButton>
      </div>
      <MenuButton
        enabled={leftAlign?.enabled}
        isActive={() => paragraph({ nodeTextAlignment: 'left' })}
        tooltipText={t('addons.remirror.fields.editor.alignLeft', 'Left align')}
        onClick={() => chain.leftAlign().focus().run()}
      >
        <TextAlignStart />
      </MenuButton>
      <MenuButton
        enabled={centerAlign?.enabled}
        isActive={() => paragraph({ nodeTextAlignment: 'center' })}
        tooltipText={t(
          'addons.remirror.fields.editor.alignCenter', 'Center align'
        )}
        onClick={() => chain.centerAlign().focus().run()}
      >
        <TextAlignCenter />
      </MenuButton>
      <MenuButton
        enabled={rightAlign?.enabled}
        isActive={() => paragraph({ nodeTextAlignment: 'right' })}
        tooltipText={t(
          'addons.remirror.fields.editor.alignRight', 'Right align'
        )}
        onClick={() => chain.rightAlign().focus().run()}
      >
        <TextAlignEnd />
      </MenuButton>
      <MenuButton
        enabled={justifyAlign?.enabled}
        isActive={() => paragraph({ nodeTextAlignment: 'justify' })}
        tooltipText={t('addons.remirror.fields.editor.justify', 'Justify')}
        onClick={() => chain.justifyAlign().focus().run()}
      >
        <TextAlignJustify />
      </MenuButton>
    </div>
  );
};

Menu.displayName = 'Menu';

export default Menu;
