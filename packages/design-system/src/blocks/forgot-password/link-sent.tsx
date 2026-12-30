import { Button, useToast } from '@wideset/react';
import { useEffect, useId, useRef } from 'react';

import { LINK_LIFETIME, RESEND_COOLDOWN, ROUTES } from './data';
import { TextButton } from './text-button';
import { useCooldown } from './use-cooldown';

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

type LinkSentProps = {
  email: string;
  /** Back to the form, to correct the address. */
  onChangeEmail: () => void;
};

/**
 * The card after a reset link was requested. It says the same whether the account exists or not,
 * names the address and how long the link works, and lets the link be sent again once a cooldown
 * has run out. Focus moves to the title, so a screen reader reads the new state.
 */
export function LinkSent({ email, onChangeEmail }: LinkSentProps) {
  const id = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const { showToast } = useToast();
  const [left, restart] = useCooldown(RESEND_COOLDOWN);

  useEffect(() => title.current?.focus(), []);

  const resend = () => {
    // Send the reset link again here.
    restart();
    showToast({ content: `We sent a new link to ${email}`, status: 'success' });
  };

  return (
    <section aria-labelledby={`${id}-title`} className="gap-ws-12 flex w-full flex-col">
      <div className="gap-ws-5 mb-ws-5 flex flex-col">
        <h1
          ref={title}
          id={`${id}-title`}
          tabIndex={-1}
          className="typography-title-md text-ws-static-strong outline-none"
        >
          Check your e-mail
        </h1>
        <p className="typography-body-md text-ws-static-base">
          If there is an Orbit account for <span className="text-ws-static-strong">{email}</span>, a
          link to reset your password is on its way. It works for {LINK_LIFETIME}.
        </p>
      </div>
      <Button asChild size="lg" variant="secondary" preset="border" className="w-full">
        <a href={ROUTES.signIn}>Back to sign in</a>
      </Button>
      <p className="typography-body-md text-ws-static-subtle">
        Didn’t get it? Check spam,{' '}
        {left > 0 ? (
          <>
            resend it in <span className="tabular-nums">{clock(left)}</span>
          </>
        ) : (
          <TextButton onClick={resend}>resend it</TextButton>
        )}{' '}
        or{' '}
        <span className="whitespace-nowrap">
          <TextButton onClick={onChangeEmail}>use a different e-mail</TextButton>.
        </span>
      </p>
    </section>
  );
}
