import type { ComponentPropsWithoutRef, MouseEvent } from 'react';
import { classNames } from '@junipero/react';

export declare interface ToolbarButtonProps
  extends ComponentPropsWithoutRef<'button'> {
  active?: boolean;
  label: string;
}

/**
 * Doesn't take the focus from the editor when clicked, so that the selection
 * is kept
 */
const ToolbarButton = ({
  active,
  label,
  className,
  onMouseDown,
  ...rest
}: ToolbarButtonProps) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    aria-pressed={active}
    className={classNames(
      'oak-lexical-button inline-flex h-7 min-w-7 items-center justify-center',
      'gap-0.5 rounded-md px-1.5 cursor-pointer transition-colors',
      'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2',
      'focus-visible:outline-ring disabled:cursor-not-allowed',
      'disabled:opacity-50 enabled:hover:bg-accent',
      'enabled:hover:text-foreground',
      'data-[state=open]:bg-accent data-[state=open]:text-foreground',
      '[&_svg]:size-4',
      active ? 'bg-accent text-foreground' : 'text-muted-foreground',
      className,
    )}
    onMouseDown={(e: MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      onMouseDown?.(e);
    }}
    { ...rest }
  />
);

ToolbarButton.displayName = 'ToolbarButton';

export default ToolbarButton;
