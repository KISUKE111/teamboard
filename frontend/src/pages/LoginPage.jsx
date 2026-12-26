import { Alert, Button, Form, Input } from 'antd';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getToken, saveSession } from '../api/session.js';
import { login } from '../api/teamboardApi.js';
import AuthCard from '../components/AuthCard.jsx';

export default function LoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (getToken()) {
    return <Navigate to="/" replace />;
  }

  async function handleLogin(values) {
    setIsLoading(true);
    try {
      saveSession(await login(values));
      navigate('/');
    } catch (loginError) {
      setError(loginError.message);
      setIsLoading(false);
    }
  }

  return (
    <AuthCard title="Login">
      <Form layout="vertical" onFinish={handleLogin}>
        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}
        >
          <Input autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: 'Please enter your password' }]}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
        <Button type="primary" htmlType="submit" block loading={isLoading}>
          Log in
        </Button>
      </Form>
      <p>
        No account? <Link to="/register">Register</Link>
      </p>
    </AuthCard>
  );
}
