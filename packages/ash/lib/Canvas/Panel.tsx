import { classNames } from '@junipero/react';

import { useBuilder, useEditor } from '../hooks';
import ChevronIcon from '../Icon/ChevronIcon';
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
        'oak-ash-canvas-panel-toggle oak:group oak:absolute oak:top-0',
        'oak:bottom-0 oak:w-2 oak:flex oak:items-center',
        canvasPanelOpened
          ? left ? 'oak:left-full' : 'oak:right-full'
          : left ? 'oak:left-0' : 'oak:right-0',
      )}
    >
      <button
        type="button"
        className={classNames(
          'oak:absolute oak:z-40 oak:flex oak:items-center',
          'oak:justify-center oak:w-4 oak:h-12',
          left ? 'oak:left-0 oak:rounded-r-md' : 'oak:right-0 oak:rounded-l-md',
          'oak:bg-velvet oak:text-seashell oak:cursor-pointer',
          'oak:opacity-0 oak:group-hover:opacity-100',
          'oak:focus-visible:opacity-100 oak:transition-opacity',
        )}
        aria-label={canvasPanelOpened
          ? builder.getText('ash.canvasPanel.hide', 'Hide panel')
          : builder.getText('ash.canvasPanel.show', 'Show panel')}
        aria-expanded={canvasPanelOpened}
        onClick={() => setCanvasPanelOpened(!canvasPanelOpened)}
      >
        <ChevronIcon
          className={canvasPanelOpened === left ? 'oak:rotate-180' : undefined}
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
        'oak:order-first': left,
      })}
      defaultWidth={canvasPanel.defaultWidth ?? 420}
      minWidth={canvasPanel.minWidth ?? 280}
      maxWidth={canvasPanel.maxWidth ?? 800}
    >
      { toggle }
      <div className="oak:flex-auto oak:min-h-0 oak:overflow-auto">
        { canvasPanel.render() }
      </div>
    </Sidebar>
  );
};

Panel.displayName = 'CanvasPanel';

export default Panel;
