import * as React from 'react';
import { cn } from 'src/lib/utils';

import { FieldLabel } from '../field-label/FieldLabel';
import { HelperText } from '../helper-text/HelperText';
import {
  FormFieldControlProvider,
  FormFieldControlReset,
  mergeFormFieldAria,
} from './FormField.context';
import { hasContent } from './FormField.logic';
import type { FormFieldProps } from './FormField.types';
import {
  formFieldContentVariants,
  formFieldLabelRowVariants,
  formFieldLabelVariants,
  formFieldVariants,
} from './FormField.variants';

export const FormField = React.forwardRef<HTMLDivElement | HTMLFieldSetElement, FormFieldProps>(
  (
    {
      children,
      variant = 'vertical',
      className,
      WrapperComponent = 'div',
      errorText,
      helperText,
      helperTextId: helperTextIdProp,
      label,
      suffix,
      tooltip,
      tooltipAriaLabel,
      aside,
      ...props
    },
    ref,
  ) => {
    const hasLabel = hasContent(label);
    const hasTooltip = hasContent(tooltip);
    const hasAside = hasContent(aside);
    const hasLabelRow = hasLabel || hasTooltip || hasAside;
    const generatedHelperTextId = React.useId();
    const helperTextId = helperTextIdProp || generatedHelperTextId;
    const hasHelperText = Boolean(errorText || helperText);

    const helperTextComponent = hasHelperText ? (
      <HelperText
        key={errorText ? 'error' : 'helper'}
        state={errorText ? 'error' : 'default'}
        showIcon={!!errorText}
        id={helperTextId}
      >
        {errorText || helperText}
      </HelperText>
    ) : null;

    const controlContext = React.useMemo(
      () => ({
        helperTextId: hasHelperText ? helperTextId : undefined,
        invalid: Boolean(errorText),
      }),
      [hasHelperText, helperTextId, errorText],
    );

    const linkedChild =
      hasHelperText &&
      React.isValidElement<React.AriaAttributes>(children) &&
      children.type !== React.Fragment
        ? React.cloneElement(children, mergeFormFieldAria(children.props, controlContext))
        : children;
    const control =
      React.isValidElement(children) && typeof children.type === 'string' ? (
        <FormFieldControlReset>{linkedChild}</FormFieldControlReset>
      ) : (
        linkedChild
      );

    const content = (
      <>
        {(hasLabelRow || variant === 'horizontal') && (
          <div data-slot="form-field-label-content" className={formFieldLabelVariants({ variant })}>
            {hasLabelRow && (
              <div data-slot="form-field-label-row" className={formFieldLabelRowVariants()}>
                {hasLabel && (
                  <FieldLabel {...props}>
                    {label}
                    <FieldLabel.RequiredIndicator />
                    {hasContent(suffix) && (
                      <>
                        {' '}
                        <FieldLabel.Suffix>{suffix}</FieldLabel.Suffix>
                      </>
                    )}
                  </FieldLabel>
                )}
                {hasTooltip && (
                  <FieldLabel.Tooltip aria-label={tooltipAriaLabel}>{tooltip}</FieldLabel.Tooltip>
                )}
                {hasAside && <FieldLabel.Aside>{aside}</FieldLabel.Aside>}
              </div>
            )}
            {variant === 'horizontal' && helperTextComponent}
          </div>
        )}
        <div data-slot="form-field-content" className={formFieldContentVariants({ variant })}>
          <FormFieldControlProvider value={controlContext}>{control}</FormFieldControlProvider>
          {variant === 'vertical' && helperTextComponent}
        </div>
      </>
    );
    const combinedClassName = cn(formFieldVariants({ variant }), className);

    if (WrapperComponent === 'fieldset') {
      return (
        <fieldset
          ref={ref as React.Ref<HTMLFieldSetElement>}
          data-slot="form-field"
          className={combinedClassName}
        >
          {content}
        </fieldset>
      );
    }

    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        data-slot="form-field"
        className={combinedClassName}
      >
        {content}
      </div>
    );
  },
);

FormField.displayName = 'FormField';
