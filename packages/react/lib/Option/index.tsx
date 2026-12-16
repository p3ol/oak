import {
  type MouseEvent,
  type RefObject,
  type ReactNode,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  type TooltipSimpleProps,
  Tooltip,
  classNames,
} from '@junipero/react';

import type { OakRef, SpecialComponentPropsWithRef } from '../types';
import { useBuilder } from '../hooks';
import Icon from '../Icon';

export interface OptionProps
  extends SpecialComponentPropsWithRef<'a', OptionRef> {
  iconClassName?: string;
  option?: {
    icon: ReactNode | (() => ReactNode)
  };
  renderIcon?: () => ReactNode;
  draggable?: boolean;
  name?: ReactNode;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  tooltipProps?: Partial<TooltipSimpleProps>;
}

export interface OptionRef extends OakRef {
  innerRef: RefObject<HTMLAnchorElement>;
  closeTooltip(): void;
}

const Option = ({
  ref,
  className,
  iconClassName,
  option,
  renderIcon,
  draggable,
  name,
  onClick,
  tooltipProps,
  ...rest
}: OptionProps) => {
  const { floatingsRef } = useBuilder();
  const innerRef = useRef<HTMLAnchorElement>(null);
  const [tooltipOpened, setTooltipOpened] = useState(false);

  useImperativeHandle(ref, () => ({
    isOak: true,
    innerRef,
    closeTooltip: () => setTooltipOpened(false),
  }));

  const onClick_ = (e: MouseEvent<HTMLAnchorElement>) => {
    setTooltipOpened(false);
    onClick?.(e);
  };

  const inner = (
    <a
      { ...rest }
      ref={innerRef}
      onClick={onClick_}
      href="#"
      draggable={draggable ?? false}
      className={classNames(
        'option flex items-center justify-center',
        className
      )}
    >
      { renderIcon ? renderIcon() : (
        <Icon
          className={classNames('size-4', iconClassName)}
        >
          { typeof option?.icon === 'function'
            ? option?.icon?.() : option?.icon }
        </Icon>
      ) }
    </a>
  );

  return name ? (
    <Tooltip.Simple
      container={floatingsRef.current || '.oak'}
      text={name}
      open={tooltipOpened}
      onOpenChange={setTooltipOpened}
      { ...tooltipProps }
    >
      { inner }
    </Tooltip.Simple>
  ) : inner;
};

Option.displayName = 'Option';

export default Option;
