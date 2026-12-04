import { Switch } from '@wideset/react';

export default function SwitchDescribed() {
  return (
    <Switch>
      <Switch.Label>Email notifications</Switch.Label>
      <Switch.Description>Sent once a day</Switch.Description>
    </Switch>
  );
}
