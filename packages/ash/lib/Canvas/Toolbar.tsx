import {
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  IconButton,
  InfiniteCanvas,
  Tooltip,
  classNames,
} from '@junipero/react';
import { Hand, MousePointer2, Plus, Redo2, Undo2 } from 'lucide-react';

import type { Tool } from '../types';
import { useBuilder, useEditor } from '../hooks';
import Insert from '../Insert';
import Text from '../Text';

const stop = (e: MouseEvent) => e.stopPropagation();

export declare interface ToolbarButtonProps {
  active?: boolean;
  /** Accessible name of the button (the title is only a tooltip) */
  label?: string;
  disabled?: boolean;
  title: ReactNode;
  shortcut?: string;
  children: ReactNode;
  onClick: () => void;
}

export const ToolbarButton = ({
  active,
  label,
  disabled,
  title,
  shortcut,
  children,
  onClick,
}: ToolbarButtonProps) => {
  const { floatingsRef } = useBuilder();

  return (
    <Tooltip.Simple
      container={floatingsRef?.current}
      side="top"
      disabled={disabled}
      text={(
        <span className="flex items-center gap-2">
          { title }
          { shortcut && <span className="opacity-60">{ shortcut }</span> }
        </span>
      )}
    >
      <IconButton
        variant={active ? 'primary' : 'ghost'}
        disabled={disabled}
        aria-pressed={active}
        aria-label={label}
        onClick={onClick}
      >
        { children }
      </IconButton>
    </Tooltip.Simple>
  );
};

/**
 * Components catalogue displayed above the toolbar
 */
const CataloguePopover = ({ onClose }: { onClose: () => void }) => {
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = innerRef.current;
    // The canvas captures wheel events to pan/zoom, the catalogue needs to
    // be scrollable
    const onWheel = (e: WheelEvent) => e.stopPropagation();
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && onClose();

    const onMouseDown = (e: Event) => {
      if (!el?.parentElement?.contains(e.target as Node)) {
        onClose();
      }
    };

    el?.addEventListener('wheel', onWheel);
    globalThis.addEventListener('keydown', onKeyDown);
    globalThis.addEventListener('mousedown', onMouseDown, true);

    return () => {
      el?.removeEventListener('wheel', onWheel);
      globalThis.removeEventListener('keydown', onKeyDown);
      globalThis.removeEventListener('mousedown', onMouseDown, true);
    };
  }, [onClose]);

  return (
    <div
      ref={innerRef}
      className={classNames(
        'absolute bottom-full left-0 mb-2 w-[300px]',
        'max-h-[min(480px,60vh)] overflow-y-auto bg-popover',
        'text-popover-foreground rounded-lg shadow-popover',
        'border border-border',
      )}
    >
      <Insert compact onInsert={onClose} />
    </div>
  );
};

const Toolbar = () => {
  const { builder, canUndo, canRedo, undo, redo } = useBuilder();
  const { activeTool, setTool } = useEditor();
  const [catalogueOpened, setCatalogueOpened] = useState(false);
  const closeCatalogue = useCallback(() => setCatalogueOpened(false), []);

  const tools: { id: Tool; title: ReactNode; shortcut: string; icon: ReactNode }[] = [{
    id: 'move',
    title: <Text name="ash.tools.move">Move</Text>,
    shortcut: 'V',
    icon: <MousePointer2 />,
  }, {
    id: 'pan',
    title: <Text name="ash.tools.pan">Hand tool</Text>,
    shortcut: 'H',
    icon: <Hand />,
  }];

  return (
    <InfiniteCanvas.Controls
      size="2"
      className={classNames(
        'oak-ash-toolbar absolute bottom-4 left-1/2',
        '-translate-x-1/2 z-20 gap-1! p-1!',
        // Not enough room to be centered next to the zoom controls
        '@max-[600px]:left-auto @max-[600px]:right-4',
        '@max-[600px]:translate-x-0',
      )}
      onClick={stop}
    >
      <ToolbarButton
        active={catalogueOpened}
        title={<Text name="ash.tools.insert">Insert component</Text>}
        onClick={() => setCatalogueOpened(o => !o)}
      >
        <Plus />
      </ToolbarButton>
      { catalogueOpened && (
        <CataloguePopover onClose={closeCatalogue} />
      ) }
      <InfiniteCanvas.ControlsSeparator />
      { tools.map(t => (
        <ToolbarButton
          key={t.id}
          active={activeTool === t.id}
          title={t.title}
          shortcut={t.shortcut}
          onClick={() => setTool(t.id)}
        >
          { t.icon }
        </ToolbarButton>
      )) }
      <InfiniteCanvas.ControlsSeparator />
      <ToolbarButton
        disabled={!canUndo}
        label={builder.getText('core.tooltips.undo', 'Undo')}
        title={<Text name="core.tooltips.undo">Undo</Text>}
        shortcut="⌘Z"
        onClick={() => undo()}
      >
        <Undo2 />
      </ToolbarButton>
      <ToolbarButton
        disabled={!canRedo}
        label={builder.getText('core.tooltips.redo', 'Redo')}
        title={<Text name="core.tooltips.redo">Redo</Text>}
        shortcut="⇧⌘Z"
        onClick={() => redo()}
      >
        <Redo2 />
      </ToolbarButton>
    </InfiniteCanvas.Controls>
  );
};

Toolbar.displayName = 'Toolbar';

export default Toolbar;
