import { Redo2, Undo2 } from 'lucide-react';
import { Tooltip, IconButton } from '@junipero/react';

import { useBuilder } from '../hooks';
import Text from '../Text';

export declare interface HistoryButtonsProps {
  canUndo: boolean;
  canRedo: boolean;
}

const HistoryButtons = ({
  canUndo,
  canRedo,
}: HistoryButtonsProps) => {
  const { builder, floatingsRef } = useBuilder();

  return (
    <div className="flex gap-2">
      <Tooltip.Simple
        disabled={!canUndo}
        container={floatingsRef.current}
        text={<Text name="core.tooltips.undo">Undo</Text>}
      >
        <IconButton
          variant="secondary"
          aria-label={builder.getText('core.tooltips.undo', 'Undo')}
          onClick={builder.undo.bind(builder)}
          disabled={!canUndo}
        >
          <Undo2 />
        </IconButton>
      </Tooltip.Simple>
      <Tooltip.Simple
        disabled={!canRedo}
        container={floatingsRef.current}
        text={<Text name="core.tooltips.redo">Redo</Text>}
      >
        <IconButton
          variant="secondary"
          aria-label={builder.getText('core.tooltips.redo', 'Redo')}
          onClick={builder.redo.bind(builder)}
          disabled={!canRedo}
        >
          <Redo2 />
        </IconButton>
      </Tooltip.Simple>
    </div>
  );
};

HistoryButtons.displayName = 'HistoryButtons';

export default HistoryButtons;
