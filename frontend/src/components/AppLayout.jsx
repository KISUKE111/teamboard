import { Flex, Layout, Switch, theme } from 'antd';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { clearSession, getToken, getUser } from '../api/session.js';
import { logout } from '../api/teamboardApi.js';
import { ACCENT, INK } from '../theme.js';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import runAction from './runAction.js';

// One line of the menu. NavLink tells us if its page is open, so we can highlight it.
function MenuLink({ to, icon, children }) {
  const { token } = theme.useToken();

  return (
    <NavLink
      to={to}
      end={to === '/'}
      className="menu-link"
      style={({ isActive }) =>
        isActive
          ? { background: ACCENT, color: INK, fontWeight: 600 }
          : { color: token.colorText, fontWeight: 400 }
      }
    >
      <Icon name={icon} size={20} />
      {children}
    </NavLink>
  );
}

export default function AppLayout({ isDark, onThemeChange }) {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }
  const user = getUser();

  async function handleLogout() {
    await runAction(logout);
    // The real logout: without the token the browser cannot call the API any more.
    clearSession();
    navigate('/login');
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* On a small screen the menu hides, and Ant Design shows a button to open it. */}
      <Layout.Sider
        width={256}
        breakpoint="lg"
        collapsedWidth={0}
        style={{ position: 'sticky', top: 0, height: '100vh', background: 'transparent' }}
      >
        <div style={{ height: '100%', padding: '20px 0 20px 20px', boxSizing: 'border-box' }}>
          <Flex
            vertical
            justify="space-between"
            style={{
              height: '100%',
              boxSizing: 'border-box',
              padding: 16,
              borderRadius: 20,
              background: token.colorBgContainer,
              color: token.colorText,
            }}
          >
            <Flex vertical gap={6}>
              <div style={{ padding: '6px 6px 22px' }}>
                <Logo />
              </div>
              <MenuLink to="/" icon="projects">
                Dashboard
              </MenuLink>
              <MenuLink to="/my-tasks" icon="list">
                My tasks
              </MenuLink>
              {user.role === 'admin' && (
                <MenuLink to="/admin" icon="shield">
                  Admin
                </MenuLink>
              )}
            </Flex>

            <Flex vertical gap={6}>
              <Flex align="center" gap={12} style={{ padding: '11px 14px', fontSize: 15 }}>
                <Icon name="moon" size={20} />
                <span style={{ flex: 1 }}>Dark mode</span>
                <Switch aria-label="Dark mode" checked={isDark} onChange={onThemeChange} />
              </Flex>
              <MenuLink to="/profile" icon="user">
                {user.name}
              </MenuLink>
              <button
                type="button"
                className="menu-link"
                onClick={handleLogout}
                style={{
                  border: 'none',
                  background: 'none',
                  color: token.colorText,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                <Icon name="logout" size={20} />
                Log out
              </button>
            </Flex>
          </Flex>
        </div>
      </Layout.Sider>
      <Layout.Content style={{ minWidth: 0, padding: 20 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Outlet />
        </div>
      </Layout.Content>
    </Layout>
  );
}
