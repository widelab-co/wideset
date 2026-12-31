/**
 * Drops the props a consumer passed as `undefined`, so `<nav aria-label="Main" {...omitUndefined(props)}>`
 * keeps its default, as it does when the prop is left out.
 */
export const omitUndefined = <Props extends object>(props: Props): Props =>
  Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined)) as Props;
