import {
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  use,
} from 'react';
import {
  type AddonObject,
  type ComponentObject,
  type ComponentOverride,
  type ComponentsGroupObject,
  type ElementObject,
  type BuilderOptions,
  Builder,
} from '@oakjs/core';
import {
  mockState,
  useEffectAfterMount,
} from '@junipero/react';

import {
  type BuilderContextValue,
  type EditorContextValue,
  BuilderContext,
  EditorContext,
} from './contexts';
import type { PreviewValue } from './types';
import { commitDrop, getDefaultInsertTarget } from './dnd';
import {
  parseClipboardElements,
  pasteElements,
  serializeElements,
} from './clipboard';
import {
  canElement,
  duplicateElements,
  getSelectedNodes,
  getSelectionAfterRemoval,
  removeElements,
} from './selection';
import {
  hasTextSelection,
  isBuilderActive,
  isShortcutScoped,
  readClipboard,
} from './utils';

export interface UseRootBuilderProps {
  activeTextSheet?: string;
  content?: ElementObject[];
  defaultContent?: ElementObject[];
  addons?: AddonObject[];
  options?: Partial<BuilderOptions>;
  onChange?: (content: ElementObject[]) => void;
  onEvent?: (eventName: string, ...args: any[]) => void;
}

export interface RootBuilderState {
  content: ElementObject[];
  activeTextSheet: string | null;
  canUndo: boolean;
  canRedo: boolean;
  /**
   * Incremented on every content update: the content array is mutated in
   * place by the builder, so its reference cannot be used to detect changes
   */
  version: number;
  addons?: AddonObject[];
  options?: Partial<BuilderOptions>;
}

export const useRootBuilder = ({
  activeTextSheet,
  content,
  defaultContent,
  onChange,
  onEvent,
  ...opts
}: UseRootBuilderProps = {}) => {
  const builder = useMemo(() => (
    new Builder({
      ...opts,
      content: defaultContent || content,
    })
  // We purposely want to create the builder only once, and will update
  // its options & content through effects
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), []);
  const [state, dispatch] = useReducer(mockState<RootBuilderState>, {
    content: builder.getContent(),
    activeTextSheet: null,
    addons: opts.addons,
    options: opts.options,
    canUndo: false,
    canRedo: false,
    version: 0,
  });
  const version = useRef(0);

  const onChangeRef = useRef(onChange);
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onChangeRef.current = onChange;
    onEventRef.current = onEvent;
  }, [onChange, onEvent]);

  // Allow to change the content from outside
  useEffectAfterMount(() => {
    if (content === builder.getContent()) {
      return;
    }

    builder.logger
      .log('[react] Value prop changed:', content);
    builder.setContent(content, { emit: false });

    dispatch({
      content: builder.getContent(),
      canUndo: builder.canUndo(),
      canRedo: builder.canRedo(),
      version: ++version.current,
    });
  }, [content]);

  useEffect(() => {
    const unsubscribe = builder.subscribe((
      eventName: string,
      ...args: any[]
    ) => {
      switch (eventName) {
        case 'content.update': {
          const [content_] = args;
          builder.logger
            .log('[react] Receiving content from builder:', content_);
          dispatch({
            content: content_,
            canUndo: builder.canUndo(),
            canRedo: builder.canRedo(),
            version: ++version.current,
          });
          onChangeRef.current?.(content_);
          break;
        }
        // Triggers a rerender when the active text sheet changes
        case 'sheets.setActive': {
          const [activeTextSheet] = args;
          builder.logger.log(
            '[react] Receiving active texts sheet from builder:',
            activeTextSheet
          );
          dispatch({ activeTextSheet });
          break;
        }
        case 'history.commit':
        case 'history.reset': {
          dispatch({
            canUndo: builder.canUndo(),
            canRedo: builder.canRedo(),
          });
          break;
        }
        case 'addons.update': {
          const [addons] = args;
          builder.logger.log(
            '[react] Receiving addons from builder:',
            addons,
          );
          dispatch({ addons });
          break;
        }
        case 'options.update': {
          const [options] = args;
          builder.logger.log(
            '[react] Receiving options from builder:',
            options,
          );
          dispatch({ options });
          break;
        }
      }

      onEventRef.current?.(eventName, ...args);
    });

    return () => {
      builder.logger.log('[react] Destroying builder instance');
      unsubscribe();
    };
  }, [builder]);

  // Allow to change the active text sheet from outside
  useEffect(() => {
    if (activeTextSheet === state.activeTextSheet) {
      return;
    }

    builder.setActiveTextSheet(activeTextSheet);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTextSheet]);

  useEffect(() => {
    if (opts.addons === state.addons) {
      return;
    }

    builder.setAddons(opts.addons);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.addons]);

  useEffect(() => {
    if (opts.options === state.options) {
      return;
    }

    builder.setOptions(opts.options);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.options]);

  return { builder, ...state };
};

export const useBuilder = () => use<BuilderContextValue>(BuilderContext);
export const useEditor = () => use<EditorContextValue>(EditorContext);

const NO_PREVIEW_VALUE: PreviewValue = {};

/**
 * Values of the preview settings (see `PreviewSettingObject`), e.g. to render
 * an element differently once a form has been submitted. Empty outside of the
 * builder (renderers can be used to render the final content too).
 */
export const usePreviewValue = (): PreviewValue =>
  use<EditorContextValue>(EditorContext)?.previewValue ?? NO_PREVIEW_VALUE;

/**
 * Components that can be inserted from the catalogue (insert panel &
 * toolbar), and helpers to insert them at the default location (after or
 * inside the selected element, or at the end of the page).
 */
export const useCatalogue = () => {
  const { builder, addons } = useBuilder();
  const { tree, selectedId, select } = useEditor();

  const groups = useMemo<ComponentsGroupObject[]>(() => (
    builder.getAvailableComponents()
      .filter(g => g.usable !== false && (
        builder.getOverride('component', g.id) as ComponentOverride
      )?.usable !== false)
      .map(g => ({
        ...g,
        components: g.components.filter((c: ComponentObject) => {
          const override = builder
            .getOverride('component', c.id) as ComponentOverride;

          return (override?.usable ?? c.usable) !== false;
        }),
      }))
      .filter(g => g.components.length > 0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [builder, addons]);

  const insert = useCallback((component: ComponentObject) => {
    const target = getDefaultInsertTarget(
      builder, tree, component.id, selectedId
    );
    const element = commitDrop(
      builder,
      tree,
      { type: 'component', componentId: component.id },
      target,
    );

    if (element?.id !== undefined) {
      select(String(element.id));
    }

    return element;
  }, [builder, tree, selectedId, select]);

  const paste = useCallback(async () => {
    const added = pasteElements(
      builder,
      tree,
      selectedId,
      parseClipboardElements(builder, await readClipboard()),
    );

    if (added?.[0]?.id !== undefined) {
      select(String(added[0].id));
    }
  }, [builder, tree, selectedId, select]);

  return { groups, insert, paste };
};

/**
 * Marks the builder as active/inactive depending on where the user last
 * clicked (see isBuilderActive)
 */
export const useInteractionTracking = (root: RefObject<HTMLElement>) => {
  useEffect(() => {
    const onPointerDown = (e: Event) => {
      if (root.current) {
        root.current.dataset.oakActive = String(
          root.current.contains(e.target as Node)
        );
      }
    };

    document.addEventListener('pointerdown', onPointerDown, true);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [root]);
};

/**
 * Figma-like keyboard shortcuts:
 * - V / H: move & hand tools, hold space to pan temporarily
 * - Backspace / Delete: remove the selected elements
 * - Cmd/Ctrl + A: select every element (top level elements)
 * - Cmd/Ctrl + D: duplicate the selected elements
 * - Cmd/Ctrl + Z / Shift + Cmd/Ctrl + Z: undo / redo
 * - Escape: select the parent element (or clear selection), or only keep the
 *   last selected element when several are selected
 * - Cmd/Ctrl + C / X / V: copy, cut & paste elements
 * - Cmd/Ctrl + S: save (if `onSave` is set), even while typing in a field
 *
 * Zoom shortcuts are handled by the canvas.
 */
export const useShortcuts = ({
  rootRef,
  builder,
  editor,
  setTemporaryPan,
  undo,
  redo,
  save,
  enabled = true,
}: {
  rootRef: RefObject<HTMLElement>;
  builder: Builder;
  editor: EditorContextValue;
  setTemporaryPan: (enabled: boolean) => void;
  undo: () => void;
  redo: () => void;
  save?: () => void;
  enabled?: boolean;
}) => {
  const latest = useRef(editor);
  latest.current = editor;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const isScoped = (e: Event) => isShortcutScoped(e, rootRef.current);

    // Clipboard events are used rather than keyboard shortcuts to read &
    // write the clipboard without asking for permissions
    const onCopy = (e: ClipboardEvent, cut = false) => {
      if (!isScoped(e) || hasTextSelection()) {
        return;
      }

      const { tree, selectedIds, selectMany } = latest.current;
      const nodes = getSelectedNodes(tree, selectedIds)
        .filter(node => canElement(builder, node.element, 'copyable'));

      if (!nodes.length) {
        return;
      }

      e.preventDefault();
      e.clipboardData?.setData(
        'text/plain',
        serializeElements(nodes.map(node => node.element)),
      );

      if (cut) {
        const removed = removeElements(builder, nodes);

        if (removed.length) {
          const next = getSelectionAfterRemoval(removed);
          selectMany(next ? [next] : []);
        }
      }
    };

    const onCut = (e: ClipboardEvent) => onCopy(e, true);

    const onPaste = (e: ClipboardEvent) => {
      if (!isScoped(e)) {
        return;
      }

      const elements = parseClipboardElements(
        builder, e.clipboardData?.getData('text/plain')
      );

      if (!elements.length) {
        return;
      }

      e.preventDefault();

      const { tree, selectedId, selectMany } = latest.current;
      const added = pasteElements(builder, tree, selectedId, elements);

      if (added?.length) {
        selectMany(added
          .filter(element => element?.id !== undefined)
          .map(element => String(element.id)));
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // Saving also works while typing in a field of the builder
      if (
        save &&
        (e.metaKey || e.ctrlKey) &&
        !e.altKey &&
        (e.key.toLowerCase() === 's' || e.code === 'KeyS')
      ) {
        if (isBuilderActive(rootRef.current)) {
          // Prevents the browser's "Save page" dialog
          e.preventDefault();
          save();
        }

        return;
      }

      if (!isScoped(e)) {
        return;
      }

      const {
        tree,
        selectedId,
        selectedIds,
        select,
        selectMany,
        setTool,
      } = latest.current;
      const mod = e.metaKey || e.ctrlKey;
      const node = selectedId ? tree.nodes.get(selectedId) : null;
      const nodes = getSelectedNodes(tree, selectedIds);

      if (e.code === 'Space' && !mod) {
        e.preventDefault();

        if (!e.repeat) {
          setTemporaryPan(true);
        }

        return;
      }

      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();

        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }

        return;
      }

      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();

        return;
      }

      // Every element of the page (top level elements: actions on them apply
      // to their children)
      if (mod && !e.altKey && (e.key.toLowerCase() === 'a' || e.code === 'KeyA')) {
        e.preventDefault();
        selectMany(tree.root.nodes.map(n => n.id));

        return;
      }

      if (mod && e.key.toLowerCase() === 'd' && nodes.length) {
        e.preventDefault();
        const duplicates = duplicateElements(builder, nodes);

        if (duplicates.length) {
          selectMany(duplicates.map(element => String(element.id)));
        }

        return;
      }

      if (mod) {
        return;
      }

      switch (e.key) {
        case 'v':
        case 'V':
          setTool('move');
          break;
        case 'h':
        case 'H':
          setTool('pan');
          break;
        case 'Escape':
          // Several elements: only keep the last one selected
          if (selectedIds.length > 1) {
            select(selectedId);
          } else {
            select(node?.parent ? String(node.parent.id) : null);
          }

          break;
        case 'Backspace':
        case 'Delete': {
          if (!nodes.length) {
            break;
          }

          const removed = removeElements(builder, nodes);

          if (removed.length) {
            e.preventDefault();
            const next = getSelectionAfterRemoval(removed);
            selectMany(next ? [next] : []);
          }

          break;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setTemporaryPan(false);
      }
    };

    const onBlur = () => setTemporaryPan(false);

    globalThis.addEventListener('keydown', onKeyDown);
    globalThis.addEventListener('keyup', onKeyUp);
    globalThis.addEventListener('blur', onBlur);
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCut);
    document.addEventListener('paste', onPaste);

    return () => {
      globalThis.removeEventListener('keydown', onKeyDown);
      globalThis.removeEventListener('keyup', onKeyUp);
      globalThis.removeEventListener('blur', onBlur);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCut);
      document.removeEventListener('paste', onPaste);
    };
  }, [enabled, builder, rootRef, setTemporaryPan, undo, redo, save]);
};
