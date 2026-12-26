import { Button, Card, Flex, Form, Input, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { getUser, saveUser } from '../api/session.js';
import { updateProfile } from '../api/teamboardApi.js';
import runAction from '../components/runAction.js';

export default function ProfilePage() {
  const navigate = useNavigate();
  const user = getUser();

  async function handleSave(values) {
    const isSaved = await runAction(async () => saveUser(await updateProfile(values)));
    if (isSaved) {
      message.success('Profile saved');
      navigate('/');
    }
  }

  return (
    <Flex vertical gap="large" style={{ maxWidth: 480 }}>
      <Typography.Title level={2} style={{ margin: 0 }}>
        My profile
      </Typography.Title>
      <Card>
        <Typography.Text type="secondary">{user.email}</Typography.Text>
        <Form
          layout="vertical"
          initialValues={{ name: user.name }}
          onFinish={handleSave}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, whitespace: true, message: 'Please enter your name' }]}
          >
            <Input maxLength={50} autoComplete="name" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="New password (leave empty to keep the old one)"
            rules={[{ min: 8, message: 'Please use at least 8 characters' }]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="currentPassword" label="Current password (only for a new password)">
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit">
            Save profile
          </Button>
        </Form>
      </Card>
    </Flex>
  );
}
