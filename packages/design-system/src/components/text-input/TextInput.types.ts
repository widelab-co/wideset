import type { VariantProps } from 'class-variance-authority';
import type {
  ChangeEventHandler,
  ComponentProps,
  ForwardRefExoticComponent,
  HTMLAttributes,
  InputHTMLAttributes,
  MouseEventHandler,
  PropsWithoutRef,
  ReactNode,
  Ref,
  RefAttributes,
  RefObject,
} from 'react';

import type { MotionProps } from '../../motion/Motion.types';
import type { IconSource } from '../../types/icon.types';
import type { Button } from '../button/Button';
import type { IconButton } from '../button/IconButton';
import type { textInputInfoVariants, textInputVariants } from './TextInput.variants';
import type { TextInputButton } from './TextInputButton';
import type { TextInputClearButton } from './TextInputClearButton';
import type { TextInputIcon } from './TextInputIcon';
import type { TextInputIconButton } from './TextInputIconButton';
import type { TextInputInput } from './TextInputInput';
import type { TextInputPrefix } from './TextInputPrefix';
import type { TextInputSuffix } from './TextInputSuffix';

export type TextInputContextValue = {
  size: VariantProps<typeof textInputVariants>['size'];
  variant: VariantProps<typeof textInputVariants>['variant'];
  inputRef: RefObject<HTMLInputElement | null>;
  disabled?: boolean;
  /**
   * Current input value — the root's `value` when controlled, its mirror otherwise. A number stays
   * a number: in a `type="number"` field React then compares by value and keeps a half-typed
   * decimal such as `1.0`. `NaN`, which `valueAsNumber` gives for an empty field, becomes `''`.
   */
  currentValue: NonNullable<InputHTMLAttributes<HTMLInputElement>['value']>;
  /**
   * The input's change handler: syncs the uncontrolled mirror, then calls the
   * root's `onChange`. The clear button reaches it through a real `input` event
   * on the element, never by calling it directly.
   */
  handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  motion: boolean;
  /** Input props given to the root; `TextInput.Input` spreads them under its own. */
  inputProps?: Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'size' | 'defaultValue' | 'value' | 'onChange'
  >;
  /** The ref given to the root; `TextInput.Input` attaches it beside `inputRef`. */
  forwardedInputRef?: Ref<HTMLInputElement>;
};

/**
 * `defaultValue` is omitted: without `value` the field keeps its own value,
 * starting empty. To start with a value, control it with `value` + `onChange`.
 */
export type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'defaultValue'> &
  MotionProps &
  VariantProps<typeof textInputVariants> & {
    /** Layout/context overrides for the outer container. Visual styling goes through `variant`, `preset` and `size`. */
    className?: string;
    /**
     * Compound subcomponents (`TextInput.Prefix`, `TextInput.Input`, `TextInput.Suffix`, …). When omitted, a default `<input>` is rendered.
     * Input props and the `ref` given to the root reach `TextInput.Input` too; a prop set on `TextInput.Input` wins, except `onChange`, which runs in both places.
     * `value`, `disabled` and `readOnly` go on the root only. Use one `TextInput.Input` per field.
     */
    children?: ReactNode;
  };

export type TextInputWithSubComponents = ForwardRefExoticComponent<
  PropsWithoutRef<TextInputProps> & RefAttributes<HTMLInputElement>
> & {
  Prefix: typeof TextInputPrefix;
  Suffix: typeof TextInputSuffix;
  Input: typeof TextInputInput;
  IconButton: typeof TextInputIconButton;
  Button: typeof TextInputButton;
  Icon: typeof TextInputIcon;
  ClearButton: typeof TextInputClearButton;
};

/**
 * The native input inside a composed field. The field's state belongs to `TextInput`, where the
 * frame and `TextInput.ClearButton` read it: set `value`, `disabled` and `readOnly` there.
 */
export type TextInputInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'defaultValue' | 'value' | 'disabled' | 'readOnly' | 'onChange'
> & {
  /** Set `value` on `TextInput`. */
  value?: never;
  /** Set `disabled` on `TextInput`. */
  disabled?: never;
  /** Set `readOnly` on `TextInput`. */
  readOnly?: never;
  /** Called with the change event before the `onChange` on `TextInput`; both run. */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /** Additional CSS classes merged with the rendered element. */
  className?: string;
};

export type TextInputInfoProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof textInputInfoVariants> & {
    position: 'prefix' | 'suffix';
    /**
     * What this affix holds. Figma insets an affix by the kind of content it
     * carries, not only by `size` — text sits roomier than an icon, and an icon
     * button (which has padding of its own) tighter than both.
     *
     * Inferred from the parts in `children` when omitted, so the common cases need no prop:
     * `TextInput.Button` and plain text take the text inset, `TextInput.IconButton` and
     * `TextInput.ClearButton` the icon-button inset, anything else the icon inset.
     */
    content?: 'text' | 'icon' | 'iconButton';
  };

/** An icon action within the input. */
export type TextInputIconButtonProps = ComponentProps<typeof IconButton>;

/** A text action within the input. */
export type TextInputButtonProps = ComponentProps<typeof Button>;

/** An icon rendered within `TextInput`. */
export type TextInputIconProps = {
  /** The icon to render inside a `TextInput.Prefix` / `TextInput.Suffix`. Sized automatically from the input's `size`. */
  icon: IconSource;
  /** Layout/context overrides for the icon. */
  className?: string;
};

/** The action clearing the input value. */
export type TextInputClearButtonProps = Omit<
  ComponentProps<typeof IconButton>,
  'icon' | 'children' | 'asChild' | 'preset' | 'variant' | 'size' | 'disabled'
> & {
  /** Icon rendered inside the clear button. Defaults to `RiCloseLine`. */
  icon?: IconSource;
  /** Accessible label. Defaults to `'Clear'`. */
  'aria-label'?: string;
  /**
   * Runs before the field is cleared. Call `event.preventDefault()` to keep the value, for
   * example while a save is in progress.
   */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /**
   * Called after the value is cleared and the input's `onChange` has run with an empty value,
   * in both controlled and uncontrolled modes. Use it for side effects such as resetting
   * filters; validate in `onChange`, which also sees a value deleted by hand.
   */
  onClear?: () => void;
  /** Layout/context overrides for the button. */
  className?: string;
  /** Layout/context overrides for the icon. */
  iconClassName?: string;
};
