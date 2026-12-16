import type { ComponentPropsWithoutRef, MouseEvent, ReactNode } from 'react';
import { Tooltip, classNames } from '@junipero/react';

import { useRemirrorField } from './context';

export interface MenuButtonProps extends ComponentPropsWithoutRef<'a'> {
  onClick?: () => void;
  enabled?: () => boolean;
  isActive?: () => boolean;
  tooltipText?: ReactNode;
}

const MenuButton = ({
  onClick,
  enabled,
  isActive,
  className,
  tooltipText,
  ...rest
}: MenuButtonProps) => {
  const { container } = useRemirrorField();

  const onClick_ = (e: MouseEvent) => {
    e.preventDefault();
    onClick?.();
  };

  if (!enabled?.()) {
    return null;
  }

  return (
    <Tooltip.Simple text={tooltipText} container={container}>
      <a
        className={classNames(
          'menu-button flex h-7 min-w-7 items-center justify-center rounded-md',
          'px-1 no-underline cursor-pointer transition-colors outline-none',
          'hover:bg-accent hover:text-accent-foreground',
          'focus-visible:outline-2 focus-visible:-outline-offset-2',
          'focus-visible:outline-ring [&_svg]:size-4',
          isActive?.()
            ? 'bg-accent text-accent-foreground'
            : 'text-muted-foreground',
          className,
        )}
        { ...rest }
        href="#"
        onClick={onClick_}
      />
    </Tooltip.Simple>
  );
};

MenuButton.displayName = 'MenuButton';

export default MenuButton;
