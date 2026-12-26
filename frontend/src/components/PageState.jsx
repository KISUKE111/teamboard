import { Alert, Button, Spin } from 'antd';

// What a page shows while it has no data yet: an error message or a loading circle.
export default function PageState({ error, onRetry }) {
  if (error) {
    return (
      <Alert type="error" showIcon message={error} action={<Button onClick={onRetry}>Retry</Button>} />
    );
  }
  return (
    <div style={{ padding: 64, textAlign: 'center' }}>
      <Spin size="large" />
    </div>
  );
}
