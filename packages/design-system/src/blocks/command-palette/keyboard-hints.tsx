import type { RemixiconComponentType } from '@remixicon/react';
import { Button, IconButton } from '@wideset/react';
import type { MouseEvent, ReactNode, Ref } from 'react';

/** One hint: the keys, then what they do. */
export function Hint({ keys, children }: { keys: ReactNode; children: string }) {
  return (
    <span className="gap-ws-5 typography-body-md text-ws-static-subtle flex items-center">
      {keys}
      {children}
    </span>
  );
}

const keepFocus = (event: MouseEvent) => event.preventDefault();

type KeyButtonProps = (
  | { icon: RemixiconComponentType; name: string; children?: never }
  | { icon?: never; name?: never; children: string }
) & {
  ref?: Ref<HTMLButtonElement>;
  onClick?: () => void;
};

export const KeyButton = ({ ref, icon, name, children, onClick, ...props }: KeyButtonProps) =>
  icon ? (
    <IconButton
      ref={ref}
      icon={icon}
      aria-label={name}
      size="xs"
      variant="secondary"
      preset="border"
      tabIndex={-1}
      onMouseDown={keepFocus}
      onClick={onClick}
      {...props}
    />
  ) : (
    <Button
      ref={ref}
      size="xs"
      variant="secondary"
      preset="border"
      tabIndex={-1}
      onMouseDown={keepFocus}
      onClick={onClick}
      {...props}
    >
      {children}
    </Button>
  );
KeyButton.displayName = 'KeyButton';
