import type { ComponentObject, ElementObject } from '@oakjs/core';
import { type RefObject, type MouseEvent, cloneElement, useState } from 'react';
import { Dialog } from '@junipero/react';

import type { SpecialComponentPropsWithRef } from '../types';
import type { EditableRef } from '.';
import { useBuilder } from '../hooks';
import Text from '../Text';
import Form from './Form';

export interface ModalEditableProps
  extends SpecialComponentPropsWithRef<any, EditableRef> {
  element: ElementObject;
  component: ComponentObject;
}

const ModalEditable = ({
  ref,
  element,
  component,
  children,
}: ModalEditableProps) => {
  const { floatingsRef } = useBuilder();
  const [opened, setOpened] = useState(false);

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e?.preventDefault();
    setOpened(true);
  };

  return (
    <>
      { cloneElement(children, { onClick }) }
      <Dialog.Root open={opened} onOpenChange={setOpened}>
        <Dialog.Content
          variant="panel"
          className="panel editable overflow-y-auto!"
          closable={false}
          container={floatingsRef.current}
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">
            <Text>{ component?.name as string }</Text>
          </Dialog.Title>
          <Form
            element={element}
            component={component}
            onSave={() => setOpened(false)}
            onCancel={() => setOpened(false)}
            editableRef={ref as RefObject<EditableRef>}
          />
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};

ModalEditable.displayName = 'ModalEditable';

export default ModalEditable;
