/**
 * `underline="hover"` leaves the underline off until hover and keyboard focus, for a link in a
 * short line of interface text: a value in a details list, a deal name in a header, a footer
 * link. The primary colour alone marks it at rest, so keep the default inside prose.
 */
import { TextLink } from '@wideset/react';

export default function TextLinkUnderline() {
  return (
    <dl className="gap-x-ws-8 gap-y-ws-4 typography-body-md grid w-[24rem] max-w-full grid-cols-[auto_1fr]">
      <dt className="text-ws-static-subtle">E-mail</dt>
      <dd>
        <TextLink href="mailto:maya@lumenstudio.co" underline="hover">
          maya@lumenstudio.co
        </TextLink>
      </dd>
      <dt className="text-ws-static-subtle">Deal</dt>
      <dd>
        <TextLink href="#deal-lumen-renewal" underline="hover">
          Lumen Studio renewal
        </TextLink>
      </dd>
      <dt className="text-ws-static-subtle">Calendar</dt>
      <dd>
        <TextLink href="#book-a-meeting" underline="hover">
          Book a meeting
        </TextLink>
      </dd>
    </dl>
  );
}
