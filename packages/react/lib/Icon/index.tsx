import {
  type ComponentPropsWithRef,
  type ReactElement,
  cloneElement,
  isValidElement,
} from 'react';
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
import { classNames } from '@junipero/react';

const Icon = ({
  ref,
  className,
  children,
  ...rest
}: ComponentPropsWithRef<any>) => {
  if (typeof children === 'function') {
    return children({ ref });
  }

  if (isValidElement(children)) {
    const element = children as ReactElement<{ className?: string }>;

    return cloneElement(element, {
      className: classNames('icon', element.props.className, className),
    });
  }

  const Component = ({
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
    <Component
      ref={ref}
      className={classNames('icon shrink-0', className)}
      { ...rest }
    />
  );
};

Icon.displayName = 'Icon';

export default Icon;
