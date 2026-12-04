import {
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useMemo,
} from 'react';

import type { RendererComponentProps } from '../../types';
import { containerAttributes, mergeAttributes } from '../../utils';

const Clickable = ({
  element,
  attributes,
  renderContainer,
  onEvent,
}: RendererComponentProps) => {
  const isLink = (element.action || 'link') === 'link';
  const children = renderContainer('content');
  const attrs = useMemo(() => ({
    ...mergeAttributes(attributes, {
      className: 'oak:block oak:cursor-pointer oak:no-underline',
      style: { color: 'inherit' },
    }),
    ...containerAttributes('content'),
  }), [attributes]);

  const onClick = useCallback((e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    onEvent?.(element.event, element);
  }, [onEvent, element]);

  const onKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (
      e.target !== e.currentTarget ||
      (e.key !== 'Enter' && e.key !== ' ')
    ) {
      return;
    }

    e.preventDefault();
    onEvent?.(element.event, element);
  }, [onEvent, element]);

  if (isLink) {
    return (
      <a
        { ...attrs }
        href={element.url || undefined}
        target={element.target || undefined}
        rel={element.target === '_blank' ? 'noopener noreferrer' : undefined}
      >
        { children }
      </a>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      { ...attrs }
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      { children }
    </div>
  );
};

Clickable.displayName = 'ClickableRenderer';

export default Clickable;
