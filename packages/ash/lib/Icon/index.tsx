import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/react';
import {
  type LucideIcon,
  CircleHelp,
  Columns3,
  Heading,
  Image,
  ListCollapse,
  MousePointerClick,
  RectangleHorizontal,
  RectangleVertical,
  TextAlignStart,
  UnfoldVertical,
} from 'lucide-react';

const Icon = ({
  ref,
  className,
  children,
  ...rest
}: ComponentPropsWithRef<any>) => {
  if (typeof children === 'function') {
    return children({ ref, className });
  }

  if (typeof children !== 'string') {
    return children ?? null;
  }

  const Comp = ({
    row: Columns3,
    col: RectangleVertical,
    blank_space: UnfoldVertical,
    title: Heading,
    multiline: TextAlignStart,
    image: Image,
    button: RectangleHorizontal,
    foldable: ListCollapse,
    clickable: MousePointerClick,
  } as Record<string, LucideIcon>)[children] ?? CircleHelp;

  return (
    <Comp
      aria-hidden
      size={16}
      { ...rest }
      ref={ref}
      className={classNames('icon flex-none', className)}
    />
  );
};

Icon.displayName = 'Icon';

export default Icon;
