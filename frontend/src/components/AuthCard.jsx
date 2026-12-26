import { Flex, Typography, theme } from 'antd';
import Logo from './Logo.jsx';

// The panel in the middle of the screen for Login and Register.
export default function AuthCard({ title, children }) {
  const { token } = theme.useToken(); // the colors of the current theme

  return (
    <Flex
      align="center"
      justify="center"
      style={{ minHeight: '100vh', padding: 20, background: token.colorBgLayout }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          padding: 36,
          borderRadius: 24,
          background: token.colorBgContainer,
          color: token.colorText,
        }}
      >
        <Logo />
        <p style={{ margin: '16px 0 28px', color: token.colorTextSecondary }}>
          See who does what, by when, and how far your project is.
        </p>
        <Typography.Title level={3}>{title}</Typography.Title>
        {children}
      </div>
    </Flex>
  );
}
