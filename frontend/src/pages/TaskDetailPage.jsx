import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Flex,
  Form,
  Input,
  Popconfirm,
  Row,
  Select,
  Typography,
} from 'antd';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getUser } from '../api/session.js';
import {
  createComment,
  deleteTask,
  getChecklist,
  getComments,
  getLabels,
  getMembers,
  getProject,
  getTask,
  getTaskProgress,
  updateTask,
} from '../api/teamboardApi.js';
import BackLink from '../components/BackLink.jsx';
import Checklist from '../components/Checklist.jsx';
import CommentItem from '../components/CommentItem.jsx';
import DailyProgress from '../components/DailyProgress.jsx';
import FilesPanel from '../components/FilesPanel.jsx';
import Icon from '../components/Icon.jsx';
import PageState from '../components/PageState.jsx';
import PanelTitle from '../components/PanelTitle.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskTags from '../components/TaskTags.jsx';
import { canDeleteComment, canDeleteTask, canEditComment } from '../components/permissions.js';
import getDueText from '../components/dueText.js';
import runAction from '../components/runAction.js';
import { STATUS_OPTIONS } from '../components/taskOptions.js';
import useLoad from '../components/useLoad.js';

// The task comes first, because it tells us which project to load.
async function loadTaskPage(taskId) {
  const task = await getTask(taskId);
  const [project, members, labels, comments, progressEntries, checklist] = await Promise.all([
    getProject(task.projectId),
    getMembers(task.projectId),
    getLabels(task.projectId),
    getComments(taskId),
    getTaskProgress(taskId),
    getChecklist(taskId),
  ]);
  return { task, project, members, labels, comments, progressEntries, checklist };
}

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [commentForm] = Form.useForm();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { data, error, reload } = useLoad(() => loadTaskPage(id), [id]);

  if (error || !data) {
    return <PageState error={error} onRetry={reload} />;
  }
  const { task, project, members, labels, comments, progressEntries, checklist } = data;
  const user = getUser();
  const projectPath = `/projects/${project.id}`;

  async function handleStatusChange(status) {
    if (await runAction(() => updateTask(id, { status }))) {
      reload();
    }
  }

  async function handleDeleteTask() {
    if (await runAction(() => deleteTask(id))) {
      navigate(projectPath);
    }
  }

  async function handleAddComment({ content }) {
    if (await runAction(() => createComment(id, content))) {
      commentForm.resetFields();
      reload();
    }
  }

  return (
    <Flex vertical gap="middle">
      <BackLink to={projectPath}>Back to {project.name}</BackLink>
      <Flex align="flex-start" justify="space-between" gap="middle" wrap="wrap">
        <Flex vertical gap="small">
          <Typography.Title level={2} style={{ margin: 0 }}>
            {task.title}
          </Typography.Title>
          <TaskTags task={task} />
        </Flex>
        <Flex gap="small">
          <Button icon={<Icon name="edit" />} onClick={() => setIsFormOpen(true)}>
            Edit task
          </Button>
          {canDeleteTask(user, task, project) && (
            <Popconfirm title="Delete this task and its comments?" onConfirm={handleDeleteTask}>
              <Button danger icon={<Icon name="trash" />}>
                Delete task
              </Button>
            </Popconfirm>
          )}
        </Flex>
      </Flex>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Flex vertical gap="middle">
            <Card>
              <Descriptions column={2}>
                <Descriptions.Item label="Status">
                  <Select
                    aria-label="Status"
                    value={task.status}
                    options={STATUS_OPTIONS}
                    onChange={handleStatusChange}
                    style={{ width: 140 }}
                  />
                </Descriptions.Item>
                <Descriptions.Item label="Due">{getDueText(task.dueDate)}</Descriptions.Item>
                <Descriptions.Item label="Assignee">
                  {task.assignee?.name ?? 'Nobody'}
                </Descriptions.Item>
                <Descriptions.Item label="Created by">{task.creator.name}</Descriptions.Item>
              </Descriptions>
              <Typography.Text>{task.description || 'No description'}</Typography.Text>
            </Card>

            <Checklist taskId={task.id} items={checklist} onChanged={reload} />

            <Card title={<PanelTitle icon="comment">Comments</PanelTitle>}>
              <Flex vertical gap="middle">
                {comments.length === 0 && (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No comments yet" />
                )}
                {comments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    canEdit={canEditComment(user, comment)}
                    canDelete={canDeleteComment(user, comment, project)}
                    onChanged={reload}
                  />
                ))}
                <Form form={commentForm} layout="inline" onFinish={handleAddComment}>
                  <Form.Item
                    name="content"
                    style={{ flex: 1 }}
                    rules={[{ required: true, whitespace: true, message: 'Please write something' }]}
                  >
                    <Input placeholder="Write a comment" maxLength={500} />
                  </Form.Item>
                  <Button type="primary" htmlType="submit">
                    Send
                  </Button>
                </Form>
              </Flex>
            </Card>
          </Flex>
        </Col>
        <Col xs={24} lg={10}>
          <DailyProgress task={task} entries={progressEntries} onSaved={reload} />
        </Col>
      </Row>

      <Card title={<PanelTitle icon="file">Files for this task</PanelTitle>}>
        <FilesPanel projectId={project.id} taskId={task.id} />
      </Card>

      {isFormOpen && (
        <TaskForm
          projectId={project.id}
          task={task}
          members={members}
          labels={labels}
          onClose={() => setIsFormOpen(false)}
          onSaved={reload}
        />
      )}
    </Flex>
  );
}
