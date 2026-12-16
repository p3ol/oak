import { classNames } from '@junipero/react';
import { ChevronRight } from 'lucide-react';

import { useBuilder, useEditor } from '../hooks';
import Sidebar from '../Sidebar';

const Panel = () => {
  const { builder, canvasPanel } = useBuilder();
  const { canvasPanelOpened, setCanvasPanelOpened } = useEditor();

  if (!canvasPanel) {
    return null;
  }

  const left = canvasPanel.side === 'left';

  const toggle = (
    <div
      className={classNames(
        'oak-ash-canvas-panel-toggle group absolute top-0',
        'bottom-0 w-2 flex items-center',
        canvasPanelOpened
          ? left ? 'left-full' : 'right-full'
          : left ? 'left-0' : 'right-0',
      )}
    >
      <button
        type="button"
        className={classNames(
          'absolute z-40 flex items-center',
          'justify-center w-4 h-12',
          left ? 'left-0 rounded-r-md' : 'right-0 rounded-l-md',
          'bg-primary text-primary-foreground cursor-pointer',
          'opacity-0 group-hover:opacity-100',
          'focus-visible:opacity-100 transition-opacity',
        )}
        aria-label={canvasPanelOpened
          ? builder.getText('ash.canvasPanel.hide', 'Hide panel')
          : builder.getText('ash.canvasPanel.show', 'Show panel')}
        aria-expanded={canvasPanelOpened}
        onClick={() => setCanvasPanelOpened(!canvasPanelOpened)}
      >
        <ChevronRight
          className={classNames(
            'size-3',
            { 'rotate-180': canvasPanelOpened === left },
          )}
        />
      </button>
    </div>
  );

  if (!canvasPanelOpened) {
    return toggle;
  }

  return (
    <Sidebar
      side={left ? 'left' : 'right'}
      className={classNames('oak-ash-canvas-panel', {
        'order-first': left,
      })}
      defaultWidth={canvasPanel.defaultWidth ?? 420}
      minWidth={canvasPanel.minWidth ?? 280}
      maxWidth={canvasPanel.maxWidth ?? 800}
    >
      { toggle }
      <div className="flex-auto min-h-0 overflow-auto">
        { canvasPanel.render() }
      </div>
    </Sidebar>
  );
};

Panel.displayName = 'CanvasPanel';

export default Panel;
