import { createRef } from 'react';
import { fireEvent, render } from '@testing-library/react';

import { tagsField } from './addons';

describe('tagsField', () => {
  it('should render its options inside the builder floatings', () => {
    const floatingsRef = createRef<HTMLDivElement>();
    const Field = tagsField().render;
    const tree = () => (
      <>
        <div ref={floatingsRef} />
        <Field
          value={[]}
          fieldOptions={{
            setting: {
              type: 'tags',
              options: [
                { title: 'Foo', value: 'foo' },
                { title: 'Bar', value: 'bar' },
              ],
            },
            floatingsRef,
            t: (key: string) => key,
          }}
        />
      </>
    );
    const { container, rerender, unmount } = render(tree());
    rerender(tree());

    fireEvent.keyDown(container.querySelector('input[role=combobox]'), {
      key: 'ArrowDown',
    });
    expect(floatingsRef.current
      .querySelectorAll('[data-slot=combobox-content] [role=option]').length
    ).toBe(2);

    unmount();
  });
});
