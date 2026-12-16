import type { ComponentPropsWithoutRef } from 'react';
import type { ElementObject } from '@oakjs/core';
import { classNames } from '@junipero/react';

import Text from '../../Text';

export interface ImageProps extends ComponentPropsWithoutRef<'div'> {
  element: ElementObject;
}

const Image = ({
  element,
  className,
}: ImageProps) => {
  const getName = () =>
    element.name ||
    (/data:/.test(element.url) ? (
      <Text name="core.components.image.local">Local image</Text>
    ) : element.url) || (
      <Text name="core.components.image.empty">No image</Text>
    );

  return (
    <div
      className={classNames(
        'image-component flex items-center gap-4',
        className
      )}
    >
      <div
        className={classNames(
          'preview size-[70px] rounded-[5px] bg-background bg-cover',
          'bg-center bg-no-repeat',
        )}
        style={{
          backgroundImage: element.url ? `url('${element.url}')` : null,
        }}
      />
      <div className="info">
        <div className="name text-sm">{ getName() }</div>
      </div>
    </div>
  );
};

Image.displayName = 'ImageComponent';

export default Image;
