import { Button, Col, Empty, Flex, Input, Row, Select, Typography, theme } from 'antd';
import { useState } from 'react';
import { getLabels, getMembers, getTasks, updateTask } from '../api/teamboardApi.js';
import Icon from './Icon.jsx';
import PageState from './PageState.jsx';
import ShowMore from './ShowMore.jsx';
import { StatusDot } from './StatusChart.jsx';
import TaskCard from './TaskCard.jsx';
import TaskForm from './TaskForm.jsx';
import runAction from './runAction.js';
import { PAGE_SIZE, PRIORITY_OPTIONS, SORT_OPTIONS, STATUS_OPTIONS } from './taskOptions.js';
import useLoad from './useLoad.js';

const toOptions = (items) => items.map((item) => ({ value: item.id, label: item.name }));

// The board of one project: search, filters, sorting and the three columns.
export default function BoardPanel({ project, onChanged }) {
  const { token } = theme.useToken();
  const [filters, setFilters] = useState({ sort: 'dueDate' });
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { data, error, reload } = useLoad(
    () =>
      Promise.all([
        getTasks(project.id, { ...filters, limit }),
        getMembers(project.id),
        getLabels(project.id),
      ]),
    [project.id, filters, limit]
  );

  if (error || !data) {
    return <PageState error={error} onRetry={reload} />;
  }
  const [tasks, members, labels] = data;

  function changeFilter(name, value) {
    setFilters({ ...filters, [name]: value });
    setLimit(PAGE_SIZE);
  }

  // The page above shows the chart, so it must load its numbers again too.
  function handleSaved() {
    reload();
    onChanged();
  }

  async function handleStatusChange(taskId, status) {
    if (await runAction(() => updateTask(taskId, { status }))) {
      handleSaved();
    }
  }

  // The four filters look the same, so we describe them here and draw them in one loop.
  const filterFields = [
    { name: 'status', placeholder: 'All statuses', options: STATUS_OPTIONS },
    { name: 'priority', placeholder: 'All priorities', options: PRIORITY_OPTIONS },
    { name: 'assigneeId', placeholder: 'All assignees', options: toOptions(members) },
    { name: 'labelId', placeholder: 'All labels', options: toOptions(labels) },
  ];

  return (
    <Flex vertical gap="middle">
      <Flex gap="middle">
        <Input.Search
          allowClear
          placeholder="Search tasks"
          onSearch={(search) => changeFilter('search', search)}
        />
        <Button
          type="primary"
          shape="round"
          icon={<Icon name="plus" />}
          onClick={() => setIsFormOpen(true)}
        >
          New task
        </Button>
      </Flex>
      <Flex gap="small" wrap="wrap">
        {filterFields.map((field) => (
          <Select
            key={field.name}
            allowClear
            aria-label={field.placeholder}
            placeholder={field.placeholder}
            value={filters[field.name]}
            options={field.options}
            onChange={(value) => changeFilter(field.name, value)}
            style={{ width: 150 }}
          />
        ))}
        <Select
          aria-label="Sort tasks"
          value={filters.sort}
          options={SORT_OPTIONS}
          onChange={(sort) => changeFilter('sort', sort)}
          style={{ width: 170 }}
        />
      </Flex>

      <Row gutter={[16, 16]}>
        {STATUS_OPTIONS.map((column) => {
          const columnTasks = tasks.items.filter((task) => task.status === column.value);
          return (
            <Col key={column.value} xs={24} md={8}>
              <Flex
                vertical
                gap="small"
                style={{
                  height: '100%',
                  padding: 12,
                  borderRadius: 18,
                  background: token.colorFillTertiary,
                }}
              >
                <Flex align="center" gap="small">
                  <StatusDot status={column.value} />
                  <Typography.Text strong>{column.label}</Typography.Text>
                  <Typography.Text type="secondary">{columnTasks.length}</Typography.Text>
                </Flex>
                {columnTasks.length === 0 && (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No tasks here" />
                )}
                {columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={(status) => handleStatusChange(task.id, status)}
                  />
                ))}
              </Flex>
            </Col>
          );
        })}
      </Row>
      <ShowMore
        shown={tasks.items.length}
        total={tasks.total}
        onShowMore={() => setLimit(limit + PAGE_SIZE)}
      />

      {isFormOpen && (
        <TaskForm
          projectId={project.id}
          members={members}
          labels={labels}
          onClose={() => setIsFormOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </Flex>
  );
}
