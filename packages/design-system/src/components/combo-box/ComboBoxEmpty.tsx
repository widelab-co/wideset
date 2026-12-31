import { ComboBoxRootPropsContext, useComboBoxContext } from './ComboBox.context';
import type { ComboBoxEmptyProps } from './ComboBox.types';
import { ComboBoxPopup } from './ComboBoxPopup';

const ComboBoxEmpty = ({ children = 'No results found', ...props }: ComboBoxEmptyProps) => {
  const { filteredOptions } = useComboBoxContext();

  return filteredOptions.length === 0 ? (
    <ComboBoxPopup data-slot="combo-box-empty" {...props}>
      <div role="status" className="p-ws-3">
        <div className="typography-label-sm text-ws-dynamic-secondary-default px-ws-7 py-ws-5">
          <ComboBoxRootPropsContext value={null}>{children}</ComboBoxRootPropsContext>
        </div>
      </div>
    </ComboBoxPopup>
  ) : null;
};

ComboBoxEmpty.displayName = 'ComboBox.Empty';

export { ComboBoxEmpty };
