import {
  type ReactNode,
  type RefObject,
  useImperativeHandle,
  useState,
} from 'react';
import { Popover, classNames } from '@junipero/react';

import { useLexicalField } from './context';
import ToolbarButton from './ToolbarButton';
import Icon from './Icon';

export declare interface ToolbarDropdownRef {
  close(): void;
}

export declare interface ToolbarDropdownProps {
  ref?: RefObject<ToolbarDropdownRef>;
  label: string;
  icon: ReactNode;
  active?: boolean;
  disabled?: boolean;
  className?: string;
  menuClassName?: string;
  children: ReactNode;
  onToggle?(opened: boolean): void;
}

const ToolbarDropdown = ({
  ref,
  label,
  icon,
  active,
  disabled,
  className,
  menuClassName,
  children,
  onToggle,
}: ToolbarDropdownProps) => {
  const { container } = useLexicalField();
  const [opened, setOpened] = useState(false);

  const onOpenChange = (next: boolean) => {
    setOpened(next);
    onToggle?.(next);
  };

  useImperativeHandle(ref, () => ({
    close: () => onOpenChange(false),
  }));

  return (
    <Popover.Root open={opened} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild disabled={disabled}>
        <ToolbarButton
          label={label}
          active={active}
          disabled={disabled}
          className={classNames(
            'oak-lexical-dropdown-toggle pr-1',
            className,
          )}
        >
          { icon }
          <Icon name="chevron" className="size-3!" />
        </ToolbarButton>
      </Popover.Trigger>
      <Popover.Content
        container={container}
        align="start"
        className={classNames(
          'oak-lexical-menu text-foreground',
          menuClassName || 'flex min-w-40 flex-col gap-0.5 p-1!',
        )}
        onOpenAutoFocus={e => e.preventDefault()}
        onCloseAutoFocus={e => e.preventDefault()}
      >
        { children }
      </Popover.Content>
    </Popover.Root>
  );
};

ToolbarDropdown.displayName = 'ToolbarDropdown';

export default ToolbarDropdown;
