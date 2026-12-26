import { Button, Flex, Typography } from 'antd';
import { PAGE_SIZE } from './taskOptions.js';

// Under a long list: how many rows we see, and a button to load 20 more.
export default function ShowMore({ shown, total, onShowMore }) {
  if (shown >= total) {
    return null;
  }
  return (
    <Flex align="center" justify="center" gap="middle">
      <Typography.Text type="secondary">
        Showing {shown} of {total}
      </Typography.Text>
      <Button onClick={onShowMore}>Show {PAGE_SIZE} more</Button>
    </Flex>
  );
}
