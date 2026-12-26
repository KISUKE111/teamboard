import { ConfigProvider } from 'antd';
import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';
import AdminPage from './pages/AdminPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyTasksPage from './pages/MyTasksPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import ProjectPage from './pages/ProjectPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import TaskDetailPage from './pages/TaskDetailPage.jsx';
import { getTheme, loadIsDark, saveIsDark } from './theme.js';

export default function App() {
  const [isDark, setIsDark] = useState(loadIsDark);

  useEffect(() => {
    saveIsDark(isDark);
    // Tells the browser to draw its own parts, like the date picker, in the same theme.
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }, [isDark]);

  return (
    <ConfigProvider theme={getTheme(isDark)}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* AppLayout shows the menu and sends visitors without a login to /login. */}
        <Route element={<AppLayout isDark={isDark} onThemeChange={setIsDark} />}>
          <Route path="/" element={<ProjectsPage />} />
          <Route path="/my-tasks" element={<MyTasksPage />} />
          <Route path="/projects/:id" element={<ProjectPage />} />
          <Route path="/tasks/:id" element={<TaskDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ConfigProvider>
  );
}
