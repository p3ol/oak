import type { ComponentPropsWithoutRef, MouseEvent } from 'react';
import { classNames } from '@junipero/react';

export declare interface MenuItemProps
  extends ComponentPropsWithoutRef<'button'> {
  active?: boolean;
  square?: boolean;
}

/** Dropdown entry that doesn't take the focus from the editor */
const MenuItem = ({ active, square, className, ...rest }: MenuItemProps) => (
  <button
    type="button"
    className={classNames(
      'oak-lexical-menu-item flex min-h-8 items-center gap-2 rounded-md',
      'text-left text-sm cursor-pointer outline-none hover:bg-accent',
      'focus-visible:outline-2 focus-visible:-outline-offset-2',
      'focus-visible:outline-ring [&_svg]:size-4',
      square ? 'w-8 justify-center' : 'w-full px-2 py-1',
      { 'bg-accent': active },
      className,
    )}
    onMouseDown={(e: MouseEvent) => e.preventDefault()}
    { ...rest }
  />
);

MenuItem.displayName = 'MenuItem';

export default MenuItem;
