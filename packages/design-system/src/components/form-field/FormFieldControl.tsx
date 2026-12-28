import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { type AriaAttributes, cloneElement, isValidElement, type ReactNode, type Ref } from 'react';

import {
  FormFieldControlReset,
  useFormFieldControl,
  useFormFieldControlId,
} from './FormField.context';
import type { FormFieldControlProps } from './FormField.types';

type ControlChildProps = { id?: string } & Pick<
  AriaAttributes,
  'aria-describedby' | 'aria-invalid'
>;

type LazyChild = { $$typeof: symbol; _payload: PromiseLike<ReactNode> };

// Keep: React 18 has no use(), and a bundler rejects a named import of it there.
const use = (React as unknown as Record<string, unknown>)[' use '.trim()] as
  (<T>(usable: PromiseLike<T>) => T) | undefined;

const isLazyChild = (children: unknown): children is LazyChild =>
  typeof children === 'object' &&
  children !== null &&
  (children as { $$typeof?: unknown }).$$typeof === Symbol.for('react.lazy') &&
  typeof (children as { _payload?: { then?: unknown } })._payload?.then === 'function';

const FormFieldControlSlot = ({
  id,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  children,
  ref,
  ...props
}: Omit<FormFieldControlProps, 'asChild'>) => {
  const resolved = use && isLazyChild(children) ? use(children._payload) : children;
  const child = isValidElement<ControlChildProps>(resolved) ? resolved : null;
  const controlId = useFormFieldControlId(id ?? child?.props.id);
  const fieldAria = useFormFieldControl({
    'aria-describedby':
      [ariaDescribedBy, child?.props['aria-describedby']].filter(Boolean).join(' ') || undefined,
    'aria-invalid': ariaInvalid ?? child?.props['aria-invalid'],
  });
  const wiring = { ...(controlId !== undefined && { id: controlId }), ...fieldAria };

  return (
    <FormFieldControlReset>
      <Slot
        ref={ref}
        data-slot="form-field-control"
        data-form-field-part="control"
        {...props}
        {...wiring}
      >
        {child ? cloneElement(child, wiring) : resolved}
      </Slot>
    </FormFieldControlReset>
  );
};

export const FormFieldControl = ({ asChild = false, ref, ...props }: FormFieldControlProps) =>
  asChild ? (
    <FormFieldControlSlot ref={ref} {...props} />
  ) : (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-slot="form-field-control"
      data-form-field-part="control"
      {...props}
    />
  );

FormFieldControl.displayName = 'FormField.Control';
