import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import type { ElementAttributes, RendererComponentProps } from '../../types';
import { REVEAL_EVENT, containerAttributes, mergeAttributes } from '../../utils';

export declare interface FoldableProps extends RendererComponentProps {
  /**
   * Leaves the hidden sections (collapsed content, inactive label) out of the
   * DOM instead of rendering them with the `hidden` attribute, and renders a
   * single toggle holding the active label. Ignored while editing, so that
   * every section can be selected.
   */
  unmountHidden?: boolean;
  /**
   * Renders the toggle as a native `<button>` instead of an element with a
   * `button` role
   */
  nativeToggle?: boolean;
  /**
   * Wraps the toggle in an element with a `heading` role of this level
   */
  toggleHeadingLevel?: number;
  /**
   * Additional attributes of the toggle (e.g. class names)
   */
  toggleAttributes?: ElementAttributes;
  /**
   * Additional attributes of the content
   */
  contentAttributes?: ElementAttributes;
}

/**
 * Collapsed by default: displays the "see more" label, and its content (+ the
 * "see less" label) once clicked. Every section is rendered (inactive ones are
 * `hidden`) unless `unmountHidden` is set, so that hidden elements can be
 * revealed (see `REVEAL_EVENT`).
 */
const Foldable = ({
  element,
  attributes,
  editing,
  unmountHidden,
  nativeToggle,
  toggleHeadingLevel,
  toggleAttributes,
  contentAttributes,
  renderContainer,
}: FoldableProps) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const seeMoreRef = useRef<HTMLElement>(null);
  const [opened, setOpened] = useState(false);
  const id = useId();
  const position = element.settings?.seeMorePosition || 'after';
  const active = opened ? 'seeLess' : 'seeMore';
  const single = unmountHidden && !editing;
  const contentId = `${id}-content`;
  const getToggleId = (key: string) => single
    ? `${id}-toggle`
    : `${id}-${key}`;

  // Open (or close) to display a hidden descendant asking to be revealed
  useEffect(() => {
    const el = innerRef.current;

    const onReveal = (e: Event) => {
      setOpened(!seeMoreRef.current?.contains(e.target as Node));
    };

    el?.addEventListener(REVEAL_EVENT, onReveal);

    return () => el?.removeEventListener(REVEAL_EVENT, onReveal);
  }, []);

  const toggle = () => setOpened(o => !o);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  };

  const renderToggle = (key: 'seeMore' | 'seeLess') => {
    const Tag = nativeToggle ? 'button' : 'div';

    return (
      <Tag
        key={single ? 'toggle' : key}
        ref={(node: HTMLElement | null) => {
          if (key === 'seeMore') {
            seeMoreRef.current = node;
          }
        }}
        id={getToggleId(key)}
        { ...nativeToggle
          ? { type: 'button' }
          : { role: 'button', tabIndex: 0, onKeyDown } }
        aria-expanded={opened}
        aria-controls={contentId}
        hidden={single ? undefined : key !== active}
        { ...mergeAttributes(toggleAttributes || {}, {
          className: 'oak:cursor-pointer',
        }) }
        onClick={toggle}
        { ...containerAttributes(key) }
      >
        { renderContainer(key) }
      </Tag>
    );
  };

  const toggles: ReactNode = single
    ? renderToggle(active)
    : (['seeMore', 'seeLess'] as const).map(renderToggle);

  const heading = toggleHeadingLevel ? (
    <div role="heading" aria-level={toggleHeadingLevel}>
      { toggles }
    </div>
  ) : toggles;

  return (
    <div ref={innerRef} { ...attributes }>
      { position === 'before' && heading }
      { (!single || opened) && (
        <div
          { ...contentAttributes }
          id={contentId}
          aria-labelledby={getToggleId(active)}
          hidden={!opened}
          { ...containerAttributes('content') }
        >
          { renderContainer('content') }
        </div>
      ) }
      { position !== 'before' && heading }
    </div>
  );
};

Foldable.displayName = 'FoldableRenderer';

export default Foldable;
