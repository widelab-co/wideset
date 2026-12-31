import { cn } from 'src/lib/utils';

type SharedTriggerProps = { className?: string; disabled?: boolean };

const withoutUndefined = <T extends object>(props: T): T =>
  Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined)) as T;

/** Props of a composed trigger over the ones set on its root: a prop left `undefined` on the trigger keeps the root's, and a disabled root always wins. */
export const mergeTriggerProps = <T extends SharedTriggerProps>(
  rootProps: T | null | undefined,
  ownProps: T,
): T =>
  withoutUndefined({
    ...rootProps,
    ...withoutUndefined(ownProps),
    className: cn(rootProps?.className, ownProps.className),
    disabled: rootProps?.disabled || (ownProps.disabled ?? rootProps?.disabled),
  });
