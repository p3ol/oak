import { type CSSProperties, type MouseEvent, useState } from 'react';
import { classNames } from '@junipero/core';

import type { ElementAttributes, RendererComponentProps } from '../../types';
import { mergeAttributes } from '../../utils';
import HTMLContent from '../HTMLContent';

export declare interface ButtonProps extends RendererComponentProps {
  /**
   * Renders the button inside a `div` receiving `attributes`, instead of
   * making the button the root node
   */
  wrapped?: boolean;
  /**
   * Style properties moved from `attributes.style` to the button itself when
   * `wrapped` (e.g. `['backgroundColor']`)
   */
  buttonStyleProperties?: string[];
  /**
   * Additional attributes of the button itself (the root node unless
   * `wrapped`)
   */
  buttonAttributes?: ElementAttributes & Record<string, any>;
  /**
   * Renders a link (`<a href>`) or a `<button>`. Defaults to a link for
   * elements with a `link` action.
   */
  asLink?: boolean;
  /**
   * Leaves out the default classes (layout & colors) of the button
   */
  unstyled?: boolean;
}

const Button = ({
  element,
  attributes,
  sanitizeHTML,
  onEvent,
  dark,
  wrapped,
  buttonStyleProperties = [],
  buttonAttributes,
  asLink,
  unstyled,
}: ButtonProps) => {
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);
  const isLink = (element.action || 'link') === 'link';
  const renderLink = asLink ?? isLink;
  const settings = dark
    ? { ...element.settings, ...element.settings?.dark }
    : element.settings;
  const hasStateClasses = settings?.hoverClassName ||
    settings?.activeClassName;

  const onClick = (e: MouseEvent<HTMLElement>) => {
    if (isLink) {
      return;
    }

    e.preventDefault();
    onEvent?.(element.event, element);
  };

  const { style = {}, ...rootAttributes } = attributes;
  const buttonStyle = Object.fromEntries(Object.entries(style)
    .filter(([key]) => wrapped && buttonStyleProperties.includes(key)));
  const rootStyle = Object.fromEntries(Object.entries(style)
    .filter(([key]) => !(key in buttonStyle)));

  const nodeAttributes = mergeAttributes(
    wrapped
      ? { style: buttonStyle as CSSProperties }
      : { ...rootAttributes, style: rootStyle as CSSProperties },
    {
      className: classNames(
        !unstyled && 'inline-flex items-center justify-center',
        !unstyled && 'cursor-pointer no-underline',
        !unstyled && ((element.settings?.buttonType || 'button') === 'button'
          ? classNames(
            'px-5 py-2 rounded border-0',
            dark
              ? 'bg-white text-[#1A1A1A]'
              : 'bg-[#1A1A1A] text-white',
          )
          : 'underline bg-transparent border-0 p-0'),
        hovered && settings?.hoverClassName,
        active && settings?.activeClassName,
      ),
    },
    buttonAttributes,
  );

  const button = (
    <HTMLContent
      tag={renderLink ? 'a' : 'button'}
      { ...renderLink ? {
        href: element.url || undefined,
        target: element.target || undefined,
        rel: element.target === '_blank' ? 'noopener noreferrer' : undefined,
      } : { type: 'button' } }
      { ...hasStateClasses && {
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => { setHovered(false); setActive(false); },
        onMouseDown: () => setActive(true),
        onMouseUp: () => setActive(false),
      } }
      onClick={onClick}
      { ...nodeAttributes }
      html={element.content as string}
      sanitizeHTML={sanitizeHTML}
    />
  );

  if (!wrapped) {
    return button;
  }

  return (
    <div
      { ...rootAttributes }
      style={Object.keys(rootStyle).length
        ? rootStyle as CSSProperties
        : undefined}
    >
      { button }
    </div>
  );
};

Button.displayName = 'ButtonRenderer';

export default Button;
