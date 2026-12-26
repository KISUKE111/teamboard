import { Card, Flex, Typography } from 'antd';
import Icon from './Icon.jsx';

// One number with an icon, for the dashboard and the admin page.
export default function StatCard({ icon, title, value, isWarning = false }) {
  return (
    <Card size="small" style={{ flex: '1 1 160px' }}>
      <Flex align="center" gap="middle" style={{ padding: 6 }}>
        <Icon name={icon} size={24} />
        <div>
          <Typography.Text type="secondary">{title}</Typography.Text>
          <br />
          <Typography.Text
            strong
            type={isWarning ? 'danger' : undefined}
            style={{ fontSize: 24, lineHeight: 1.2 }}
          >
            {value}
          </Typography.Text>
        </div>
      </Flex>
    </Card>
  );
}
