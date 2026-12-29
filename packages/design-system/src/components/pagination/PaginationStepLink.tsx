import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Button } from 'src/components/button/Button';
import { IconButton } from 'src/components/button/IconButton';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { usePaginationContext } from './Pagination.context';
import type { PaginationPreviousProps } from './Pagination.types';
import { paginationPageControlClassName } from './Pagination.variants';

type PaginationStepLinkProps = PaginationPreviousProps & {
  direction: 'previous' | 'next';
};

const PaginationStepLink = ({
  ref,
  direction,
  asChild = false,
  className,
  children,
  defaultMotion,
  ...props
}: PaginationStepLinkProps) => {
  const {
    type,
    localActivePage,
    pagesCount,
    prevLabel,
    nextLabel,
    prevPageAriaLabel,
    nextPageAriaLabel,
    motion: paginationMotion,
  } = usePaginationContext();
  const motion = useDefaultMotion(defaultMotion ?? paginationMotion);
  const elementRef = useComposedRefs<HTMLAnchorElement | HTMLButtonElement>(ref);
  const {
    href,
    target,
    rel,
    download,
    hrefLang,
    media,
    ping,
    referrerPolicy,
    type: linkType,
    ...elementProps
  } = props;
  const disabledProps: HTMLAttributes<HTMLElement> = elementProps;
  const linkProps = {
    href,
    target,
    rel,
    download,
    hrefLang,
    media,
    ping,
    referrerPolicy,
    type: linkType,
  };
  const isPrevious = direction === 'previous';
  const isDisabled = isPrevious ? localActivePage <= 1 : localActivePage >= pagesCount;
  const slot = isPrevious ? 'pagination-previous' : 'pagination-next';
  const icon = isPrevious ? RiArrowLeftSLine : RiArrowRightSLine;
  const ariaLabel = isPrevious ? prevPageAriaLabel : nextPageAriaLabel;
  const Comp = asChild ? Slot : 'a';
  const slotted = asChild ? <Slottable>{children}</Slottable> : null;
  const controlProps = {
    preset: 'ghost',
    size: 'sm',
    variant: 'secondary',
    defaultMotion: motion,
  } as const;

  if (type === 'overflow') {
    const label = isPrevious ? prevLabel : nextLabel;
    const content = (labelContent: ReactNode) => (
      <>
        {isPrevious ? <Button.Icon icon={icon} /> : null}
        {labelContent}
        {isPrevious ? null : <Button.Icon icon={icon} />}
      </>
    );
    const buttonProps = {
      ...controlProps,
      'aria-label': label ? undefined : ariaLabel,
      className,
    };

    return (
      <li>
        {isDisabled ? (
          <Button {...buttonProps} data-slot={slot} {...disabledProps} ref={elementRef} disabled>
            {content(label)}
          </Button>
        ) : (
          <Button {...buttonProps} asChild>
            <Comp data-slot={slot} {...elementProps} {...linkProps} ref={elementRef}>
              {slotted}
              {content(label ? <span className="px-ws-2">{label}</span> : null)}
            </Comp>
          </Button>
        )}
      </li>
    );
  }

  const iconButtonProps = {
    ...controlProps,
    'aria-label': ariaLabel,
    icon,
    className: cn(paginationPageControlClassName, className),
  };

  return (
    <li className={isPrevious ? 'me-ws-3' : 'ms-ws-3'}>
      {isDisabled ? (
        <IconButton
          {...iconButtonProps}
          data-slot={slot}
          {...disabledProps}
          ref={elementRef}
          disabled
        />
      ) : (
        <IconButton {...iconButtonProps} asChild>
          <Comp data-slot={slot} {...elementProps} {...linkProps} ref={elementRef}>
            {slotted}
          </Comp>
        </IconButton>
      )}
    </li>
  );
};

export { PaginationStepLink };
