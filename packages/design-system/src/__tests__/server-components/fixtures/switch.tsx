/** Switch with a description: the parent finds it by its type to point aria-describedby at it. */
import { Switch } from '@wideset/react';

export default function SwitchDescribed() {
  return (
    <Switch>
      <Switch.Label>Email notifications</Switch.Label>
      <Switch.Description>Sent once a day</Switch.Description>
    </Switch>
  );
}
