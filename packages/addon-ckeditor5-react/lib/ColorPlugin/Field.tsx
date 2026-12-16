import { useState } from 'react';
import { ColorField, classNames } from '@oakjs/react';

import type { Editor } from '../Editor';

export interface FieldProps {
  editor: Editor;
}

const Field = ({ editor }: FieldProps) => {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const value = editor.model.document.selection
    .getAttribute('fontColor') as string;

  const onValueChange = (color: string, { valid }: { valid: boolean }) => {
    if (valid) {
      editor.execute('fontColor', { value: color });
    }
  };

  return (
    <div
      ref={setContainer}
      className={classNames(
        'ck-reset_all-excluded ck-oak-color-field',
        '[&_[data-slot=color-field]]:w-50',
      )}
    >
      { container && (
        <ColorField
          autoFocus
          defaultValue={value}
          defaultOpen={true}
          container={container}
          onValueChange={onValueChange}
        />
      ) }
    </div>
  );
};

Field.displayName = 'Field';

export default Field;
