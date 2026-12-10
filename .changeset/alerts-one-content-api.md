---
'@wideset/react': minor
'@wideset/skills': patch
---

`InlineAlert` and `SystemAlert` have one way to write their content, the parts, and the parts now work when passed from a React Server Component, wrapped in your own component or loaded with `React.lazy`: the alert lays them out by `data-slot` instead of reading its children. `InlineAlert.Title`, `InlineAlert.Message` and `SystemAlert.Message` render their own `span`, take `className` and other props (`id`, `aria-*`, `data-*`) and forward `ref`; both `Action` parts forward `ref` too.

**Breaking:**

- The `title` and `message` props of `InlineAlert` and the `message` prop of `SystemAlert` are removed. Use the parts.
- `alertId` and `messageId` are removed from `InlineAlert`. To show a dismissed alert again, give it a new `key`.
- `InlineAlert.Outlet`, `InlineAlertOutlet`, `useInlineAlert` and the types `InlineAlertOutletProps`, `InlineAlertOutletHandle`, `InlineAlertShowConfig` and `InlineAlertItem` are removed. Keep the alerts in your state and render one `InlineAlert` per item.
- `SystemAlert` without `status` is now `info` (it was `positive`), the same default as `InlineAlert`. Set `status="positive"` where you relied on the old default.

```tsx
// before
<InlineAlert status="error" title="Payment failed" message="Your card was declined." alertId={invoice.id} />
<SystemAlert message="Your workspace is back online" />

// after
<InlineAlert key={invoice.id} status="error">
  <InlineAlert.Title>Payment failed</InlineAlert.Title>
  <InlineAlert.Message>Your card was declined.</InlineAlert.Message>
</InlineAlert>
<SystemAlert status="positive">
  <SystemAlert.Message>Your workspace is back online</SystemAlert.Message>
</SystemAlert>
```

```tsx
// before
const { ref, showInlineAlert } = useInlineAlert();
const showUploadError = () => showInlineAlert({ status: 'error', message: 'Upload failed' });
<InlineAlert.Outlet ref={ref} />;

// after: call showUploadError where the upload fails
const [alerts, setAlerts] = useState<{ id: string; message: string }[]>([]);
const showUploadError = () =>
  setAlerts((list) => [...list, { id: crypto.randomUUID(), message: 'Upload failed' }]);
const dismiss = (id: string) => setAlerts((list) => list.filter((item) => item.id !== id));
return alerts.map((alert) => (
  <InlineAlert key={alert.id} status="error" onDismiss={() => dismiss(alert.id)}>
    <InlineAlert.Message>{alert.message}</InlineAlert.Message>
  </InlineAlert>
));
```
