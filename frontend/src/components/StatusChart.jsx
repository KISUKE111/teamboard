import { Flex, Typography } from 'antd';
import { STATUS_COLORS, STATUS_OPTIONS } from './taskOptions.js';

// A bar that shows how many tasks have each status. More tasks make a part wider.
export default function StatusChart({ counts }) {
  const parts = STATUS_OPTIONS.map((option) => ({ ...option, count: counts[option.value] }));
  const description = parts.map((part) => `${part.label}: ${part.count}`).join(', ');

  return (
    <div>
      <div
        role="img"
        aria-label={`Tasks by status. ${description}`}
        style={{
          display: 'flex',
          gap: 2,
          height: 12,
          borderRadius: 6,
          overflow: 'hidden',
          background: 'rgba(139, 146, 168, 0.2)', // visible when there are no tasks
        }}
      >
        {parts
          .filter((part) => part.count > 0)
          .map((part) => (
            <div
              key={part.value}
              title={`${part.label}: ${part.count}`}
              style={{ flexGrow: part.count, background: STATUS_COLORS[part.value] }}
            />
          ))}
      </div>
      <Flex gap="middle" wrap="wrap" style={{ marginTop: 8 }}>
        {parts.map((part) => (
          <Flex key={part.value} align="center" gap={6}>
            <StatusDot status={part.value} />
            <Typography.Text type="secondary">
              {part.label} {part.count}
            </Typography.Text>
          </Flex>
        ))}
      </Flex>
    </div>
  );
}

export function StatusDot({ status }) {
  return (
    <span
      style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_COLORS[status] }}
    />
  );
}
