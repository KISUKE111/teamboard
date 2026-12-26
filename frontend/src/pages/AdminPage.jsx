import { Button, Flex, Input, Popconfirm, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { getAllSubmissions, getUsers, makeAdmin, setUserStatus } from '../api/teamboardApi.js';
import Icon from '../components/Icon.jsx';
import PageState from '../components/PageState.jsx';
import StatCard from '../components/StatCard.jsx';
import SubmissionTable from '../components/SubmissionTable.jsx';
import runAction from '../components/runAction.js';
import useLoad from '../components/useLoad.js';

export default function AdminPage() {
  const [search, setSearch] = useState('');
  const { data, error, reload } = useLoad(
    () => Promise.all([getUsers(search), getAllSubmissions()]),
    [search]
  );

  // A normal user who opens /admin gets the server's 403 message here.
  if (error || !data) {
    return <PageState error={error} onRetry={reload} />;
  }
  const [{ users, totals }, submissions] = data;

  async function handleToggle(user) {
    const newStatus = user.status === 'active' ? 'blocked' : 'active';
    if (await runAction(() => setUserStatus(user.id, newStatus))) {
      reload();
    }
  }

  async function handleMakeAdmin(user) {
    if (await runAction(() => makeAdmin(user.id))) {
      reload();
    }
  }

  const columns = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'Email', dataIndex: 'email' },
    {
      title: 'Role',
      dataIndex: 'role',
      render: (role) =>
        role === 'admin' ? (
          <Tag color="gold">
            <Icon name="shield" size={12} /> admin
          </Tag>
        ) : (
          role
        ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status) => <Tag color={status === 'active' ? 'green' : 'red'}>{status}</Tag>,
    },
    {
      title: 'Action',
      render: (_, user) => {
        const isActive = user.status === 'active';
        const isAdmin = user.role === 'admin';
        const actionName = isActive ? 'Block' : 'Unblock';
        // Admins cannot be blocked, and only active users can become admin.
        return (
          <Flex gap="small" wrap="wrap">
            {!(isAdmin && isActive) && (
              <Popconfirm title={`${actionName} ${user.name}?`} onConfirm={() => handleToggle(user)}>
                <Button
                  size="small"
                  danger={isActive}
                  icon={<Icon name={isActive ? 'cross' : 'check'} size={14} />}
                >
                  {actionName}
                </Button>
              </Popconfirm>
            )}
            {!isAdmin && isActive && (
              <Popconfirm
                title={`Make ${user.name} an admin? You cannot undo this here.`}
                onConfirm={() => handleMakeAdmin(user)}
              >
                <Button size="small" icon={<Icon name="shield" size={14} />}>
                  Make admin
                </Button>
              </Popconfirm>
            )}
          </Flex>
        );
      },
    },
  ];

  return (
    <Flex vertical gap="large">
      <Typography.Title level={2} style={{ margin: 0 }}>
        Admin
      </Typography.Title>
      <Flex gap={20} wrap="wrap">
        <StatCard icon="user" title="Users" value={totals.users} />
        <StatCard icon="projects" title="Projects" value={totals.projects} />
        <StatCard icon="list" title="Tasks" value={totals.tasks} />
      </Flex>

      <Typography.Title level={4} style={{ margin: 0 }}>
        Submitted files
      </Typography.Title>
      <SubmissionTable submissions={submissions} showProject showTask onChanged={reload} />

      <Typography.Title level={4} style={{ margin: 0 }}>
        Users
      </Typography.Title>
      <Input.Search allowClear placeholder="Search users" onSearch={setSearch} />
      <Table
        rowKey="id"
        columns={columns}
        dataSource={users}
        locale={{ emptyText: 'No users found' }}
        scroll={{ x: 'max-content' }}
      />
    </Flex>
  );
}
