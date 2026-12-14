import { Switch, SwitchDescription, SwitchLabel } from '@wideset/react';

export default function SwitchDescribed() {
  return (
    <Switch>
      <SwitchLabel>Email notifications</SwitchLabel>
      <SwitchDescription>Sent once a day</SwitchDescription>
    </Switch>
  );
}
