import { Button, Card, Empty, Flex, Typography } from 'antd';
import { Link } from 'react-router-dom';
import { updateTask } from '../api/teamboardApi.js';
import Icon from './Icon.jsx';
import PanelTitle from './PanelTitle.jsx';
import TitleLink from './TitleLink.jsx';
import getDueText from './dueText.js';
import runAction from './runAction.js';

// My next tasks on the dashboard. The round button marks a task as done.
export default function MyTasksPanel({ tasks, onChanged }) {
  async function handleDone(taskId) {
    if (await runAction(() => updateTask(taskId, { status: 'done' }))) {
      onChanged();
    }
  }

  return (
    <Card
      title={<PanelTitle icon="list">My tasks ({tasks.total})</PanelTitle>}
      extra={<Link to="/my-tasks">See all</Link>}
    >
      <Flex vertical gap="middle">
        {tasks.items.length === 0 && (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="You have no open tasks" />
        )}
        {tasks.items.map((task) => (
          <Flex key={task.id} align="center" gap="middle">
            <Button
              shape="circle"
              size="small"
              title="Mark as done"
              aria-label={`Mark ${task.title} as done`}
              icon={<Icon name="check" size={12} />}
              onClick={() => handleDone(task.id)}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <TitleLink to={`/tasks/${task.id}`}>
                <span>
                  {task.title}
                  <br />
                  <Typography.Text type={task.isOverdue ? 'danger' : 'secondary'}>
                    {task.isOverdue ? 'Overdue since ' : 'Due '}
                    {getDueText(task.dueDate)}
                  </Typography.Text>
                </span>
              </TitleLink>
            </div>
          </Flex>
        ))}
      </Flex>
    </Card>
  );
}
