import { useComposedRefs } from '@radix-ui/react-compose-refs';
import type { RootProps } from 'react-day-picker';

import { useCalendarContext } from './Calendar.context';

const CalendarRoot = ({ rootRef, ...props }: RootProps) => {
  const { ref } = useCalendarContext();
  const composedRef = useComposedRefs(rootRef, ref);

  return <div ref={composedRef} {...props} />;
};

CalendarRoot.displayName = 'CalendarRoot';

export { CalendarRoot };
