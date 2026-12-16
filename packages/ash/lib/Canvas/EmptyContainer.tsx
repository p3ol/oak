import type { ElementObject } from '@oakjs/core';
import { classNames } from '@junipero/react';

import { useBuilder } from '../hooks';
import Text from '../Text';

export declare interface EmptyContainerProps {
  element: ElementObject | null;
  containerKey: string;
  root?: boolean;
}

/**
 * Placeholder displayed in the canvas for empty containers, so that they stay
 * visible and can receive dropped elements. It is only rendered inside the
 * builder (it is not part of the rendered page).
 */
const EmptyContainer = ({ root }: EmptyContainerProps) => {
  const { emptyPageContent } = useBuilder() || {};

  return (
    <div
      data-oak-placeholder="true"
      className={classNames(
        'flex flex-col gap-4 items-center justify-center',
        'text-center border border-dashed',
        'border-cv-placeholder rounded',
        'text-cv-label select-none box-border w-full',
        'font-sans',
        root
          ? 'min-h-[240px] m-0 text-sm'
          : 'min-h-12 text-xs',
      )}
      style={{ lineHeight: 1.4 }}
    >
      { root ? (
        <>
          <Text name="ash.canvas.emptyPage">
            Drop components here, or pick one in the Insert panel
          </Text>
          { emptyPageContent && (
            <div className="oak-ash-empty-page-content">
              { emptyPageContent }
            </div>
          ) }
        </>
      ) : (
        <Text name="ash.canvas.emptyContainer">Empty</Text>
      ) }
    </div>
  );
};

EmptyContainer.displayName = 'EmptyContainer';

export default EmptyContainer;
