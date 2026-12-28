import * as React from 'react';

export type FormFieldContextValue = {
  invalid: boolean;
  labelFor?: string;
  descriptionId: string;
  errorId: string;
};

const FormFieldContext = React.createContext<FormFieldContextValue | null>(null);

export const FormFieldProvider = FormFieldContext.Provider;

export function useFormFieldContext(): FormFieldContextValue {
  const field = React.useContext(FormFieldContext);
  if (!field) throw new Error('useFormFieldContext must be used within a <FormField>');
  return field;
}

/**
 * Hands the field's control id to one control: the first to ask keeps it until it unmounts, then
 * the controls still waiting are told it is free. A control that mounts takes the id over from an
 * owner that never mounted, whose render React threw away.
 */
export type FormFieldControlIdClaim = {
  take: (claimant: string) => boolean;
  mount: (claimant: string) => boolean;
  release: (claimant: string) => void;
  subscribe: (listener: () => void) => () => void;
};

export const createControlIdClaim = (): FormFieldControlIdClaim => {
  let owner: string | undefined;
  const mounted = new Set<string>();
  const listeners = new Set<() => void>();
  return {
    take: (claimant) => {
      owner ??= claimant;
      return owner === claimant;
    },
    mount: (claimant) => {
      mounted.add(claimant);
      if (owner === undefined || !mounted.has(owner)) owner = claimant;
      return owner === claimant;
    },
    release: (claimant) => {
      mounted.delete(claimant);
      if (owner !== claimant) return;
      owner = undefined;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

export type FormFieldControlContextValue = {
  helperTextId?: string;
  invalid: boolean;
  controlId?: string;
  claim?: FormFieldControlIdClaim;
};

type FormFieldControlAria = Pick<React.AriaAttributes, 'aria-describedby' | 'aria-invalid'>;

const FormFieldControlContext = React.createContext<FormFieldControlContextValue | null>(null);

export const FormFieldControlProvider = FormFieldControlContext.Provider;

/** Stops the enclosing FormField from linking the controls inside: group items, popups. */
export const FormFieldControlReset = ({ children }: { children?: React.ReactNode }) => (
  <FormFieldControlContext.Provider value={null}>{children}</FormFieldControlContext.Provider>
);

/**
 * The control's own `aria-describedby` and `aria-invalid` merged with the enclosing FormField's:
 * its helper or error text id added once, and `aria-invalid` true while the field is invalid.
 * Keys that end up `undefined` are left out, so spreading the result never clears a default.
 */
export function useFormFieldControl(own: FormFieldControlAria): FormFieldControlAria {
  return mergeFormFieldAria(own, React.useContext(FormFieldControlContext));
}

/**
 * Marks a control's outermost element as the field's control, so the FormField layout places
 * it in the control column. Empty outside a FormField and inside a group or popup.
 */
export function useFormFieldControlPart(): { 'data-form-field-part'?: 'control' } {
  return React.useContext(FormFieldControlContext) ? { 'data-form-field-part': 'control' } : {};
}

/**
 * The control's own id, or the id the enclosing FormField's label points at. Only the first
 * control of a field takes the field's id, so a second control never repeats it; a first control
 * with its own `id` keeps that and leaves the field's id unused. When the control holding it
 * unmounts, or never mounted because React threw its render away, the next control takes it over.
 */
export function useFormFieldControlId(ownId?: string): string | undefined {
  const field = React.useContext(FormFieldControlContext);
  const claimant = React.useId();
  const claim = field?.controlId ? field.claim : undefined;
  const first = claim?.take(claimant) ?? false;
  const [, rerender] = React.useReducer((count: number) => count + 1, 0);
  const rendersId = React.useRef(first);

  React.useEffect(() => {
    rendersId.current = first;
  });

  React.useEffect(() => {
    if (!claim) return undefined;
    const tryTake = () => {
      if (claim.take(claimant) && !rendersId.current) rerender();
    };
    if (claim.mount(claimant) && !rendersId.current) rerender();
    const unsubscribe = claim.subscribe(tryTake);
    return () => {
      unsubscribe();
      claim.release(claimant);
    };
  }, [claim, claimant]);

  return ownId ?? (first ? field?.controlId : undefined);
}

export function mergeFormFieldAria(
  own: FormFieldControlAria,
  field: FormFieldControlContextValue | null,
): FormFieldControlAria {
  const ids = new Set(own['aria-describedby']?.split(/\s+/).filter(Boolean));
  if (field?.helperTextId) ids.add(field.helperTextId);
  const invalid = field?.invalid ? true : own['aria-invalid'];

  return {
    ...(ids.size > 0 && { 'aria-describedby': [...ids].join(' ') }),
    ...(invalid !== undefined && { 'aria-invalid': invalid }),
  };
}
