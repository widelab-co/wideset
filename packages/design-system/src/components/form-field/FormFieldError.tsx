import { HelperText } from '../helper-text/HelperText';
import { useFormFieldContext } from './FormField.context';
import type { FormFieldErrorProps } from './FormField.types';

export const FormFieldError = ({ children, ref, ...props }: FormFieldErrorProps) => {
  const { invalid, errorId } = useFormFieldContext();
  const present = children != null && typeof children !== 'boolean' && children !== '';

  if (!present || !invalid) return null;

  return (
    <HelperText
      ref={ref}
      data-slot="form-field-error"
      data-form-field-part="message"
      id={errorId}
      state="error"
      showIcon
      {...props}
    >
      {children}
    </HelperText>
  );
};

FormFieldError.displayName = 'FormField.Error';
