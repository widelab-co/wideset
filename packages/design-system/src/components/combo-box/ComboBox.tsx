import React from 'react';

import { ComboBoxRootPropsContext } from './ComboBox.context';
import type { ComboBoxProps, ComboBoxWithSubComponents } from './ComboBox.types';
import { ComboBoxContent } from './ComboBoxContent';
import { ComboBoxDefaultBody } from './ComboBoxDefaultBody';
import { ComboBoxEmpty } from './ComboBoxEmpty';
import { ComboBoxIcon } from './ComboBoxIcon';
import { ComboBoxItem } from './ComboBoxItem';
import { ComboBoxPrefix } from './ComboBoxPrefix';
import { ComboBoxRoot } from './ComboBoxRoot';
import { ComboBoxTrigger } from './ComboBoxTrigger';

const ComboBox = (({
  options,
  placeholder,
  className,
  children,
  clearable,
  allowCustomValue,
  disallowCustomValue = true,
  filter,
  noResultsLabel,
  value,
  defaultValue,
  onChange,
  onClear,
  size,
  preset,
  disabled,
  variant = 'primary',
  defaultMotion,
  ...props
}: ComboBoxProps) => {
  const isComposed = React.Children.toArray(children).length > 0;
  const isStrict = allowCustomValue === undefined ? disallowCustomValue : !allowCustomValue;
  const triggerProps = { className, placeholder, size, preset, disabled, variant, ...props };

  return (
    <ComboBoxRoot
      options={options}
      clearable={clearable}
      disallowCustomValue={isStrict}
      filter={filter}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      onClear={onClear}
      disabled={disabled}
      defaultMotion={defaultMotion}
    >
      <ComboBoxRootPropsContext value={triggerProps}>
        {isComposed ? children : <ComboBoxDefaultBody noResultsLabel={noResultsLabel} />}
      </ComboBoxRootPropsContext>
    </ComboBoxRoot>
  );
}) as ComboBoxWithSubComponents;

ComboBox.displayName = 'ComboBox';
ComboBox.Trigger = ComboBoxTrigger;
ComboBox.Content = ComboBoxContent;
ComboBox.Item = ComboBoxItem;
ComboBox.Empty = ComboBoxEmpty;
ComboBox.Prefix = ComboBoxPrefix;
ComboBox.Icon = ComboBoxIcon;

export { ComboBox };
