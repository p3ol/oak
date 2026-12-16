import type { ReactNode } from 'react';
import { Resizable } from 're-resizable';
import { classNames } from '@junipero/react';

export declare interface SidebarProps {
  side: 'left' | 'right';
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  className?: string;
  children?: ReactNode;
  onResize?: (width: number) => void;
}

const HANDLE_CLASS = classNames(
  'z-30 transition-colors delay-75',
  'hover:bg-ring/40 active:bg-ring',
);

const Sidebar = ({
  side,
  defaultWidth = 260,
  minWidth = 200,
  maxWidth = 520,
  className,
  children,
  onResize,
}: SidebarProps) => (
  <Resizable
    as="aside"
    className={classNames(
      'oak-ash-sidebar control-1 flex flex-col flex-none',
      'bg-background min-h-0 h-full',
      side === 'left'
        ? 'border-r border-border'
        : 'border-l border-border',
      className,
    )}
    defaultSize={{ width: defaultWidth, height: '100%' }}
    minWidth={minWidth}
    maxWidth={maxWidth}
    enable={{
      top: false,
      bottom: false,
      topLeft: false,
      topRight: false,
      bottomLeft: false,
      bottomRight: false,
      left: side === 'right',
      right: side === 'left',
    }}
    handleClasses={{ left: HANDLE_CLASS, right: HANDLE_CLASS }}
    handleStyles={{
      left: { width: 5, left: -3 },
      right: { width: 5, right: -3 },
    }}
    onResizeStop={(_e, _dir, ref) => onResize?.(ref.offsetWidth)}
  >
    { children }
  </Resizable>
);

Sidebar.displayName = 'Sidebar';

export default Sidebar;
