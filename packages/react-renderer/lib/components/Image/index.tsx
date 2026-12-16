import type {
  CSSProperties,
  ElementType,
  ImgHTMLAttributes,
} from 'react';
import { classNames } from '@junipero/core';

import type { RendererComponentProps } from '../../types';
import { isCSSVariable, mergeAttributes, toCSSUnit } from '../../utils';

export declare interface ImageProps extends RendererComponentProps {
  /**
   * Tag of the root node (`div` by default)
   */
  tag?: ElementType;
  /**
   * Additional attributes of the `<img>` (e.g. class names, sizes)
   */
  imageAttributes?: ImgHTMLAttributes<HTMLImageElement> &
    Record<`data-${string}`, string | undefined>;
  /**
   * Leaves out the default classes & styles (alignment, sizing) of the root
   * node & of the `<img>`, the ones coming from the element's settings
   * excepted
   */
  unstyled?: boolean;
}

const Image = ({
  element,
  attributes,
  editing,
  dark,
  resolveURL,
  tag: Tag = 'div',
  imageAttributes,
  unstyled,
}: ImageProps) => {
  const url = element.url && resolveURL
    ? resolveURL(element.url, element)
    : element.url;
  // Css variables can't be used as sources (see `resolveURL`)
  const src = isCSSVariable(url) ? '' : url;

  const size = element.settings?.size || 'auto';
  const imageStyle: CSSProperties = unstyled
    ? {}
    : size === 'custom'
      ? {
        width: toCSSUnit(element.settings?.width),
        height: toCSSUnit(element.settings?.height),
        maxWidth: '100%',
      }
      : size === 'full'
        ? { maxWidth: 'none' }
        : { maxWidth: '100%', height: 'auto' };
  const textAlign = element.settings?.textAlign || (!unstyled && 'left');

  return (
    <Tag
      { ...mergeAttributes(attributes, {
        style: textAlign ? { textAlign } : undefined,
      }) }
    >
      { src ? (
        <img
          src={src}
          alt={element.settings?.alt || ''}
          title={element.settings?.description || undefined}
          draggable={editing ? false : undefined}
          { ...imageAttributes }
          className={classNames(
            !unstyled && 'oak:inline-block oak:align-middle',
            imageAttributes?.className,
          ) || undefined}
          style={{ ...imageStyle, ...imageAttributes?.style }}
        />
      ) : editing ? (
        <div
          className={
            'oak:inline-flex oak:items-center oak:justify-center ' +
            'oak:w-full oak:h-32 oak:text-sm ' +
            (dark
              ? 'oak:bg-[#262626] oak:text-[#9097A3]'
              : 'oak:bg-[#F3F3F3] oak:text-[#6B778C]')
          }
        >
          No image
        </div>
      ) : null }
    </Tag>
  );
};

Image.displayName = 'ImageRenderer';

export default Image;
