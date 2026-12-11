/**
 * When an icon and text appear together, wrap the text in `StatusBadge.Label` or a custom element.
 * The icon can go before or after the label. Give an icon-only badge `role="img"` and an
 * `aria-label` with the status.
 */
import { RiCheckboxCircleFill } from '@remixicon/react';
import { StatusBadge } from '@wideset/react';

export default function StatusBadgeIcons() {
  return (
    <div className="gap-ws-8 flex flex-wrap items-center">
      <StatusBadge color="positive" role="img" aria-label="Paid">
        <StatusBadge.Icon icon={RiCheckboxCircleFill} />
      </StatusBadge>
      <StatusBadge color="positive">
        <StatusBadge.Icon icon={RiCheckboxCircleFill} />
        <StatusBadge.Label>Paid</StatusBadge.Label>
      </StatusBadge>
      <StatusBadge color="positive">
        <StatusBadge.Label>Paid</StatusBadge.Label>
        <StatusBadge.Icon icon={RiCheckboxCircleFill} />
      </StatusBadge>
    </div>
  );
}
