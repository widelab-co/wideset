import React from 'react';

import { ComboBoxRootPropsContext, useComboBoxContext } from './ComboBox.context';
import type { ComboBoxContentProps } from './ComboBox.types';
import { ComboBoxPopup } from './ComboBoxPopup';

const ComboBoxContent = ({ children, ...props }: ComboBoxContentProps) => {
  const { contentId, filteredOptions } = useComboBoxContext();

  return filteredOptions.length > 0 ? (
    <ComboBoxPopup data-slot="combo-box-content" {...props}>
      <ul
        id={contentId}
        role="listbox"
        className="p-ws-3 ws-scrollbar max-h-[18rem] overflow-y-auto"
      >
        <ComboBoxRootPropsContext value={null}>
          {typeof children === 'function'
            ? filteredOptions.map((option) => (
                <React.Fragment key={option.value}>{children(option)}</React.Fragment>
              ))
            : children}
        </ComboBoxRootPropsContext>
      </ul>
    </ComboBoxPopup>
  ) : null;
};

ComboBoxContent.displayName = 'ComboBox.Content';

export { ComboBoxContent };
