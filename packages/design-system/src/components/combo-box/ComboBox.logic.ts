import type { SelectOptionType } from '../select/Select.types';

/** Where the highlight stands: on the option moved to, else on the selected one, else on the first that can be chosen; `-1` when there is none. */
export const getHighlightedIndex = (
  options: SelectOptionType[],
  movedTo: string | undefined,
  selected: string,
) => {
  const enabledIndexOf = (value: string | undefined) =>
    options.findIndex((option) => option.value === value && !option.disabled);

  const movedToIndex = enabledIndexOf(movedTo);
  if (movedToIndex >= 0) return movedToIndex;

  const selectedIndex = enabledIndexOf(selected);
  if (selectedIndex >= 0) return selectedIndex;

  return options.findIndex((option) => !option.disabled);
};

/** The next option that can be chosen in `direction`, going round at the ends. */
export const getNextEnabledIndex = (
  options: SelectOptionType[],
  currentIndex: number,
  direction: 1 | -1,
) => {
  for (let step = 1; step <= options.length; step += 1) {
    const nextIndex = (currentIndex + step * direction + options.length) % options.length;
    if (!options[nextIndex]?.disabled) return nextIndex;
  }

  return currentIndex;
};
