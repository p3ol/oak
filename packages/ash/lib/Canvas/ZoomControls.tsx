import type { MouseEvent } from 'react';
import {
  DropdownMenu,
  InfiniteCanvas,
  classNames,
  useInfiniteCanvas,
} from '@junipero/react';
import { Minus, Moon, Plus, Sun } from 'lucide-react';

import { useBuilder, useEditor } from '../hooks';
import Text from '../Text';
import { ToolbarButton } from './Toolbar';

const stop = (e: MouseEvent) => e.stopPropagation();

export declare interface ZoomControlsProps {
  onFitWidth: () => void;
}

const ZoomControls = ({ onFitWidth }: ZoomControlsProps) => {
  const { builder, floatingsRef } = useBuilder();
  const { zoomIn, zoomOut } = useInfiniteCanvas();
  const { canvasTheme, setCanvasTheme } = useEditor();
  const dark = canvasTheme === 'dark';

  return (
    <InfiniteCanvas.Controls
      className={classNames(
        'oak-ash-zoom absolute bottom-4 left-4 z-20',
      )}
      onClick={stop}
    >
      <ToolbarButton
        label={builder.getText('ash.zoom.out', 'Zoom out')}
        title={<Text name="ash.zoom.out">Zoom out</Text>}
        shortcut="⌘-"
        onClick={() => zoomOut(150)}
      >
        <Minus />
      </ToolbarButton>
      <InfiniteCanvas.ZoomMenu container={floatingsRef?.current}>
        <InfiniteCanvas.ZoomMenuFitIntoView>
          <Text name="ash.zoom.fit">Fit into view</Text>
        </InfiniteCanvas.ZoomMenuFitIntoView>
        <DropdownMenu.Item onSelect={onFitWidth}>
          <Text name="ash.zoom.fitWidth">Fit page width</Text>
        </DropdownMenu.Item>
        <DropdownMenu.Separator />
        { [2, 1, 0.5].map(zoom => (
          <InfiniteCanvas.ZoomMenuSetZoom key={zoom} zoom={zoom} />
        )) }
        <DropdownMenu.Separator />
        <InfiniteCanvas.ZoomMenuZoomIn>
          <Text name="ash.zoom.in">Zoom in</Text>
        </InfiniteCanvas.ZoomMenuZoomIn>
        <InfiniteCanvas.ZoomMenuZoomOut>
          <Text name="ash.zoom.out">Zoom out</Text>
        </InfiniteCanvas.ZoomMenuZoomOut>
      </InfiniteCanvas.ZoomMenu>
      <ToolbarButton
        label={builder.getText('ash.zoom.in', 'Zoom in')}
        title={<Text name="ash.zoom.in">Zoom in</Text>}
        shortcut="⌘+"
        onClick={() => zoomIn(150)}
      >
        <Plus />
      </ToolbarButton>
      <InfiniteCanvas.ControlsSeparator />
      <ToolbarButton
        label={dark
          ? builder.getText('ash.canvas.lightMode', 'Preview in light mode')
          : builder.getText('ash.canvas.darkMode', 'Preview in dark mode')}
        title={dark
          ? <Text name="ash.canvas.lightMode">Preview in light mode</Text>
          : <Text name="ash.canvas.darkMode">Preview in dark mode</Text>}
        onClick={() => setCanvasTheme(dark ? 'light' : 'dark')}
      >
        { /* Displays the current theme */ }
        { dark ? <Moon /> : <Sun /> }
      </ToolbarButton>
    </InfiniteCanvas.Controls>
  );
};

ZoomControls.displayName = 'ZoomControls';

export default ZoomControls;
