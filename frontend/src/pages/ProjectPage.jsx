import { Button, Card, Flex, Popconfirm, Tabs, Typography } from 'antd';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getUser } from '../api/session.js';
import { deleteProject, getProject } from '../api/teamboardApi.js';
import ActivityPanel from '../components/ActivityPanel.jsx';
import BackLink from '../components/BackLink.jsx';
import BoardPanel from '../components/BoardPanel.jsx';
import FilesPanel from '../components/FilesPanel.jsx';
import Icon from '../components/Icon.jsx';
import PageState from '../components/PageState.jsx';
import PanelTitle from '../components/PanelTitle.jsx';
import ProjectForm from '../components/ProjectForm.jsx';
import StatusChart from '../components/StatusChart.jsx';
import TeamPanel from '../components/TeamPanel.jsx';
import { canManageProject } from '../components/permissions.js';
import runAction from '../components/runAction.js';
import useLoad from '../components/useLoad.js';

const TABS = [
  { key: 'board', label: <PanelTitle icon="board">Board</PanelTitle> },
  { key: 'files', label: <PanelTitle icon="file">Files</PanelTitle> },
  { key: 'team', label: <PanelTitle icon="team">Team</PanelTitle> },
  { key: 'activity', label: <PanelTitle icon="clock">Activity</PanelTitle> },
];

export default function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('board');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { data: project, error, reload } = useLoad(() => getProject(id), [id]);

  if (error || !project) {
    return <PageState error={error} onRetry={reload} />;
  }
  const canManage = canManageProject(getUser(), project);

  async function handleDelete() {
    if (await runAction(() => deleteProject(id))) {
      navigate('/');
    }
  }

  return (
    <Flex vertical gap="middle">
      <BackLink to="/">All projects</BackLink>
      <Flex align="flex-start" justify="space-between" gap="middle" wrap="wrap">
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            {project.name}
          </Typography.Title>
          <Typography.Text type="secondary">
            Owned by {project.owner.name}, due {project.deadline}
          </Typography.Text>
        </div>
        {canManage && (
          <Flex gap="small">
            <Button icon={<Icon name="edit" />} onClick={() => setIsFormOpen(true)}>
              Edit project
            </Button>
            <Popconfirm
              title="Delete this project with all its tasks, comments and files?"
              onConfirm={handleDelete}
            >
              <Button danger icon={<Icon name="trash" />}>
                Delete project
              </Button>
            </Popconfirm>
          </Flex>
        )}
      </Flex>
      {project.description && <Typography.Text>{project.description}</Typography.Text>}

      <Card>
        <Flex align="center" gap="large">
          <div style={{ fontSize: 32, fontWeight: 700 }}>{project.progress}%</div>
          <div style={{ flex: 1 }}>
            <StatusChart counts={project.statusCounts} />
          </div>
        </Flex>
      </Card>

      {/* Only the open tab is on the page, so it always loads fresh data. */}
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={TABS} />
      {activeTab === 'board' && <BoardPanel project={project} onChanged={reload} />}
      {activeTab === 'files' && <FilesPanel projectId={project.id} />}
      {activeTab === 'team' && <TeamPanel project={project} canManage={canManage} />}
      {activeTab === 'activity' && <ActivityPanel projectId={project.id} />}

      {isFormOpen && (
        <ProjectForm project={project} onClose={() => setIsFormOpen(false)} onSaved={reload} />
      )}
    </Flex>
  );
}
