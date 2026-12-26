import { Flex, Progress, Select, Table, Typography } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyTasks, updateTask } from '../api/teamboardApi.js';
import PageState from '../components/PageState.jsx';
import ShowMore from '../components/ShowMore.jsx';
import TaskTags from '../components/TaskTags.jsx';
import TitleLink from '../components/TitleLink.jsx';
import getDueText from '../components/dueText.js';
import runAction from '../components/runAction.js';
import { PAGE_SIZE, STATUS_OPTIONS } from '../components/taskOptions.js';
import useLoad from '../components/useLoad.js';

// My unfinished tasks from every project. The server puts overdue tasks first.
export default function MyTasksPage() {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { data, error, reload } = useLoad(() => getMyTasks(limit), [limit]);

  if (error || !data) {
    return <PageState error={error} onRetry={reload} />;
  }

  async function handleStatusChange(taskId, status) {
    if (await runAction(() => updateTask(taskId, { status }))) {
      reload();
    }
  }

  const columns = [
    {
      title: 'Task',
      dataIndex: 'title',
      render: (title, task) => (
        <Flex vertical gap="small">
          <TitleLink to={`/tasks/${task.id}`}>{title}</TitleLink>
          <TaskTags task={task} />
        </Flex>
      ),
    },
    {
      title: 'Project',
      dataIndex: 'project',
      render: (project) => <Link to={`/projects/${project.id}`}>{project.name}</Link>,
    },
    { title: 'Due', dataIndex: 'dueDate', render: getDueText },
    {
      title: 'Progress',
      dataIndex: 'progress',
      width: 160,
      render: (progress) => <Progress percent={progress} size="small" />,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status, task) => (
        <Select
          aria-label={`Status of ${task.title}`}
          value={status}
          options={STATUS_OPTIONS}
          onChange={(newStatus) => handleStatusChange(task.id, newStatus)}
          style={{ width: 130 }}
        />
      ),
    },
  ];

  return (
    <Flex vertical gap="large">
      <Typography.Title level={2} style={{ margin: 0 }}>
        My tasks
      </Typography.Title>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={data.items}
        pagination={false}
        locale={{ emptyText: 'You have no open tasks' }}
        scroll={{ x: 'max-content' }}
      />
      <ShowMore
        shown={data.items.length}
        total={data.total}
        onShowMore={() => setLimit(limit + PAGE_SIZE)}
      />
    </Flex>
  );
}
