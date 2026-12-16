import type { ComponentObject } from '@oakjs/core';
import { classNames } from '@junipero/react';
import { ClipboardPaste } from 'lucide-react';

import { useCatalogue } from '../hooks';
import Text from '../Text';
import ComponentButton from './ComponentButton';

export declare interface InsertProps {
  compact?: boolean;
  className?: string;
  onInsert?: (component: ComponentObject) => void;
}

const Insert = ({ compact, className, onInsert }: InsertProps) => {
  const { groups, insert, paste } = useCatalogue();

  const onClick = (component: ComponentObject) => {
    insert(component);
    onInsert?.(component);
  };

  return (
    <div className={classNames('flex flex-col gap-4 p-3', className)}>
      { groups.map(group => (
        <section key={group.id} className="flex flex-col gap-2">
          <h4
            className={classNames(
              'm-0 text-[11px] uppercase tracking-wide',
              'text-muted-foreground font-medium',
            )}
          >
            <Text>{ group.name }</Text>
          </h4>
          <div className="grid grid-cols-2 gap-2">
            { group.components.map((component: ComponentObject) => (
              <ComponentButton
                key={component.id}
                component={component}
                compact={compact}
                onClick={onClick}
              />
            )) }
          </div>
        </section>
      )) }

      <button
        type="button"
        onClick={async () => {
          await paste();
          onInsert?.(null);
        }}
        className={classNames(
          'flex items-center justify-center gap-2 h-9',
          'rounded-md border border-dashed border-border',
          'bg-transparent text-muted-foreground text-xs cursor-pointer',
          'hover:text-foreground hover:border-muted-foreground',
        )}
      >
        <ClipboardPaste className="size-4" />
        <Text name="core.pasteFromClipboard">Paste from clipboard</Text>
      </button>
    </div>
  );
};

Insert.displayName = 'Insert';

export default Insert;
