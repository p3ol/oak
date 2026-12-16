import type { ComponentPropsWithoutRef } from 'react';
import type { ElementObject } from '@oakjs/core';
import { classNames } from '@junipero/react';

import { sanitizeHTML } from '../../utils';
import { useBuilder } from '../../hooks';

export interface TitleProps extends ComponentPropsWithoutRef<any> {
  element: ElementObject;
}

const Title = ({ element, className }: TitleProps) => {
  const { polyfills } = useBuilder();

  const Tag = element.headingLevel || 'h1';
  const sizes: Record<string, string> = {
    h1: 'text-4xl!',
    h2: 'text-3xl!',
    h3: 'text-2xl!',
    h4: 'text-xl!',
    h5: 'text-lg!',
    h6: 'text-base!',
  };

  if (!element.content) {
    return null;
  }

  return (
    <Tag
      className={classNames(
        'm-0 sanitize-html',
        sizes[Tag],
        className
      )}
      dangerouslySetInnerHTML={
        { __html: sanitizeHTML(element.content as string, {
          parser: polyfills?.DOMParser,
          serializer: polyfills?.XMLSerializer,
        }) }
      }
    />
  );
};

Title.displayName = 'Title';

export default Title;
