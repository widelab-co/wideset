export const DATE_ISO_FORMAT = 'yyyy-MM-dd';
export const DATE_FORMAT = 'MM.dd.yyyy';

// date-fns `parse` fills the fields a format lacks from a reference date. A fixed one keeps
// parsing pure: reading the clock during render fails a Next.js prerender (cacheComponents),
// and a time-only parse anchored to "today" shifts on daylight-saving days.
export const DATE_PARSE_REFERENCE = new Date(2000, 0, 1);
