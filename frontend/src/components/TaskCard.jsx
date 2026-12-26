import { Card, Flex, Progress, Select, Typography } from 'antd';
import TaskTags from './TaskTags.jsx';
import TitleLink from './TitleLink.jsx';
import getDueText from './dueText.js';
import { STATUS_OPTIONS } from './taskOptions.js';

// One task on the board.
export default function TaskCard({ task, onStatusChange }) {
  return (
    <Card size="small">
      <Flex vertical gap="small">
        <TitleLink to={`/tasks/${task.id}`}>{task.title}</TitleLink>
        <TaskTags task={task} />
        <Progress percent={task.progress} size="small" />
        <Flex align="center" justify="space-between" gap="small">
          <Typography.Text type="secondary">
            {task.assignee?.name ?? 'Nobody'}
            <br />
            Due {getDueText(task.dueDate)}
          </Typography.Text>
          <Select
            size="small"
            aria-label={`Status of ${task.title}`}
            value={task.status}
            options={STATUS_OPTIONS}
            onChange={onStatusChange}
            style={{ width: 120, flexShrink: 0 }}
          />
        </Flex>
      </Flex>
    </Card>
  );
}
