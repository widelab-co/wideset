export const allowed: Record<string, { count: number; reason: string }> = {
  'components/progress-bar/ProgressBar.tsx': {
    count: 1,
    reason: 'asChild: a Fragment cannot take the merged props',
  },
};

export const toFix: Record<string, number> = {
  'components/breadcrumbs/Breadcrumbs.logic.tsx': 1,
  'components/combo-box/ComboBox.tsx': 4,
  'components/file-upload/FileItem.tsx': 4,
  'components/form-field/FormField.tsx': 1,
  'components/inline-alert/InlineAlert.tsx': 1,
  'components/multi-select/MultiSelect.tsx': 4,
  'components/progress-stepper/ProgressStepper.tsx': 1,
  'components/segmented-control/SegmentedControlItem.tsx': 2,
  'components/select/Select.tsx': 2,
  'components/sidebar/SidebarSection.tsx': 1,
  'components/switch/Switch.tsx': 1,
  'components/system-alert/SystemAlert.tsx': 1,
  'components/text-input/TextInputInfo.tsx': 1,
  'components/toast/Toast.tsx': 1,
};
