export const DATE_ISO_FORMAT = 'yyyy-MM-dd';
export const DATE_FORMAT = 'MM.dd.yyyy';

// Keep: reading the clock during render fails a Next.js prerender with cacheComponents.
export const DATE_PARSE_REFERENCE = new Date(2000, 0, 1);
