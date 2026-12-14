import { InlineAlert } from '@wideset/react';

import { limit } from './data';

type LimitNoticeProps = {
  /**
   * Waiting was chosen: in an app the run goes on by itself when the limit resets (the app's
   * timer or server calls the way on). The sample has no such clock, so it stays on this note.
   */
  waiting: boolean;
  onWait: () => void;
  onCancel: () => void;
  /** Goes on now, on the model that still has room. */
  onSwitch: () => void;
};

/**
 * The usage limit, over the composer it has just disabled: what happened, when it resets (how
 * long and at what time), that nothing is lost, and the two ways on. Both are the alert's own
 * actions, in the alert's colour: going on now with the other model is the bordered one, waiting
 * the ghost one (an action in an alert is never filled: it takes the alert's text colour). It is
 * persistent: it leaves when the limit does. Once waiting is chosen it turns into a plain note that
 * says what will happen, with the way to take that back.
 */
export function LimitNotice({ waiting, onWait, onCancel, onSwitch }: LimitNoticeProps) {
  const now = `Continue now with ${limit.fallback.name}`;

  if (waiting) {
    return (
      <InlineAlert status="info" orientation="vertical" persistent>
        <InlineAlert.Title>{`Tandem continues at ${limit.resetsAt}`}</InlineAlert.Title>
        <InlineAlert.Message>
          It picks up at the typecheck, then pushes. You can close this session meanwhile: the edits
          are saved.
        </InlineAlert.Message>
        <InlineAlert.Action onClick={onSwitch}>{now}</InlineAlert.Action>
        <InlineAlert.Action preset="ghost" onClick={onCancel}>
          Cancel
        </InlineAlert.Action>
      </InlineAlert>
    );
  }

  return (
    <InlineAlert status="warning" orientation="vertical" persistent>
      <InlineAlert.Title>You have reached your usage limit</InlineAlert.Title>
      <InlineAlert.Message>{`Tandem stopped after the unit tests, before the typecheck and the push. The limit resets in ${limit.resetsIn}, at ${limit.resetsAt}. The edits to 3 files are saved.`}</InlineAlert.Message>
      <InlineAlert.Action onClick={onSwitch}>{now}</InlineAlert.Action>
      <InlineAlert.Action
        preset="ghost"
        onClick={onWait}
      >{`Continue at ${limit.resetsAt}`}</InlineAlert.Action>
    </InlineAlert>
  );
}
