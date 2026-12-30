import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import {
  useFormFieldControl,
  useFormFieldControlId,
  useFormFieldControlPart,
} from '../form-field/FormField.context';
import type { TextareaProps } from './Textarea.types';
import {
  textareaMotionVariants,
  textareaVariants,
  textareaWrapperVariants,
} from './Textarea.variants';

const Textarea = ({
  ref,
  size = 'md',
  variant = 'primary',
  disabled = false,
  resize = 'vertical',
  className,
  contentClassName,
  defaultMotion,
  ...props
}: TextareaProps) => {
  const motion = useDefaultMotion(defaultMotion);
  const id = useFormFieldControlId(props.id);
  const controlPart = useFormFieldControlPart();
  const fieldAria = useFormFieldControl({
    'aria-describedby': props['aria-describedby'],
    'aria-invalid': props['aria-invalid'] ?? (variant === 'danger' || undefined),
  });
  const canResizeHorizontally = resize === 'horizontal' || resize === 'both';
  const widthClass = props.cols ? `w-auto` : canResizeHorizontally ? `w-full` : `w-full max-w-full`;

  return (
    <div
      data-slot="textarea"
      {...controlPart}
      className={cn(
        textareaWrapperVariants({ size, disabled, variant, resize }),
        textareaMotionVariants({ enabled: motion }),
        widthClass,
        className,
      )}
    >
      <textarea
        aria-invalid={variant === 'danger' || undefined}
        data-disabled={disabled || undefined}
        disabled={disabled}
        ref={ref}
        {...props}
        id={id}
        {...fieldAria}
        className={cn(textareaVariants({ size }), widthClass, contentClassName)}
      />
    </div>
  );
};

Textarea.displayName = 'Textarea';

export { Textarea };
