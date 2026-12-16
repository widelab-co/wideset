import { playground } from '../lib/playground-kit';

/** Stage and code come from `examples/app-shell/default.tsx`; this file names the trigger's absence. */
export default playground({
  from: 'AppShellProps',
  absent: {
    AppShellTrigger: 'Only in the browser, once a Sidebar is in the shell',
  },
});
