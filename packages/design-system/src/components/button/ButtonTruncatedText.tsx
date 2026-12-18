import type { PropsWithChildren } from 'react';

const ButtonTruncatedText = ({ children }: PropsWithChildren) => (
  <span data-slot="button-truncated-text" className="px-ws-2 min-w-0 truncate">
    {children}
  </span>
);

ButtonTruncatedText.displayName = 'Button.TruncatedText';

export { ButtonTruncatedText };
