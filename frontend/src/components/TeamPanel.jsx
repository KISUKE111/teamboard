import { Button, Flex, Form, Input, Popconfirm, Table, Tag, Typography } from 'antd';
import { addMember, getMembers, getWorkload, removeMember } from '../api/teamboardApi.js';
import Icon from './Icon.jsx';
import PageState from './PageState.jsx';
import runAction from './runAction.js';
import useLoad from './useLoad.js';

// The members with their open and overdue tasks. Only the owner or an admin can change the team.
export default function TeamPanel({ project, canManage }) {
  const [form] = Form.useForm();
  const { data, error, reload } = useLoad(
    () => Promise.all([getMembers(project.id), getWorkload(project.id)]),
    [project.id]
  );

  if (error || !data) {
    return <PageState error={error} onRetry={reload} />;
  }
  const [members, workload] = data;
  // Put each member and their numbers in one table row.
  const rows = members.map((member) => ({
    ...member,
    ...workload.find((entry) => entry.member.id === member.id),
  }));

  async function handleAdd({ email }) {
    if (await runAction(() => addMember(project.id, email))) {
      form.resetFields();
      reload();
    }
  }

  async function handleRemove(userId) {
    if (await runAction(() => removeMember(project.id, userId))) {
      reload();
    }
  }

  const columns = [
    {
      title: 'Member',
      dataIndex: 'name',
      render: (name, member) => (
        <>
          {name} {member.id === project.owner.id && <Tag>Owner</Tag>}
        </>
      ),
    },
    { title: 'Email', dataIndex: 'email' },
    { title: 'Open tasks', dataIndex: 'open' },
    {
      title: 'Overdue',
      dataIndex: 'overdue',
      render: (overdue) =>
        overdue > 0 ? <Typography.Text type="danger">{overdue}</Typography.Text> : 0,
    },
  ];
  if (canManage) {
    columns.push({
      title: 'Action',
      render: (_, member) =>
        member.id !== project.owner.id && (
          <Popconfirm
            title="Remove this member? Their tasks become unassigned."
            onConfirm={() => handleRemove(member.id)}
          >
            <Button size="small" danger icon={<Icon name="trash" size={14} />}>
              Remove
            </Button>
          </Popconfirm>
        ),
    });
  }

  return (
    <Flex vertical gap="middle">
      {canManage && (
        <Form form={form} layout="inline" onFinish={handleAdd}>
          <Form.Item
            name="email"
            style={{ flex: 1 }}
            rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}
          >
            <Input placeholder="Email of a registered user" />
          </Form.Item>
          <Button type="primary" htmlType="submit" icon={<Icon name="plus" />}>
            Add member
          </Button>
        </Form>
      )}
      <Table rowKey="id" columns={columns} dataSource={rows} pagination={false} />
    </Flex>
  );
}
