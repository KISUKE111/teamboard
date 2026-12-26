import { Alert, Button, Form, Input, message } from 'antd';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/teamboardApi.js';
import AuthCard from '../components/AuthCard.jsx';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleRegister(values) {
    setIsLoading(true);
    try {
      await register(values);
      message.success('Account created, please log in');
      navigate('/login');
    } catch (registerError) {
      setError(registerError.message);
      setIsLoading(false);
    }
  }

  return (
    <AuthCard title="Register">
      <Form layout="vertical" onFinish={handleRegister}>
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, whitespace: true, message: 'Please enter your name' }]}
        >
          <Input maxLength={50} autoComplete="name" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}
        >
          <Input maxLength={100} autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password (8+ characters)"
          rules={[{ required: true, min: 8, message: 'Please use at least 8 characters' }]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
        <Button type="primary" htmlType="submit" block loading={isLoading}>
          Create account
        </Button>
      </Form>
      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </AuthCard>
  );
}
