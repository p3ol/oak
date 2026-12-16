import type { ReactNode } from 'react';
import { vi } from 'vitest';

vi.mock('@junipero/transitions', async importActual => {
  const module = await importActual<typeof import('@junipero/transitions')>();

  return {
    ...module,
    slideInDownMenu: (menu: ReactNode, props: { opened?: boolean }) =>
      props.opened ? menu : null,
  };
});
