import { Button, Card, Col, Empty, Flex, Input, Row } from 'antd';
import { useState } from 'react';
import {
  getDashboard,
  getMyTasks,
  getProjects,
  pinProject,
  unpinProject,
} from '../api/teamboardApi.js';
import Icon from '../components/Icon.jsx';
import MyTasksPanel from '../components/MyTasksPanel.jsx';
import PageState from '../components/PageState.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import ProjectForm from '../components/ProjectForm.jsx';
import ShowMore from '../components/ShowMore.jsx';
import StatCard from '../components/StatCard.jsx';
import runAction from '../components/runAction.js';
import { PAGE_SIZE } from '../components/taskOptions.js';
import useLoad from '../components/useLoad.js';

const MY_TASKS_SHOWN = 5;

export default function ProjectsPage() {
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { data, error, reload } = useLoad(
    // Promise.all sends the three requests at the same time.
    () => Promise.all([getDashboard(), getProjects({ search, limit }), getMyTasks(MY_TASKS_SHOWN)]),
    [search, limit]
  );

  if (error || !data) {
    return <PageState error={error} onRetry={reload} />;
  }
  const [counts, projects, myTasks] = data;

  function handleSearch(text) {
    setSearch(text);
    setLimit(PAGE_SIZE);
  }

  async function handlePin(project) {
    const changePin = project.isPinned ? unpinProject : pinProject;
    if (await runAction(() => changePin(project.id))) {
      reload();
    }
  }

  return (
    <Flex vertical gap={20}>
      <Card size="small">
        <Flex align="center" gap="middle">
          <Input.Search allowClear placeholder="Search projects" onSearch={handleSearch} />
          <Button
            type="primary"
            shape="round"
            icon={<Icon name="plus" />}
            onClick={() => setIsFormOpen(true)}
          >
            New project
          </Button>
        </Flex>
      </Card>

      <Flex gap={20} wrap="wrap">
        <StatCard icon="projects" title="My projects" value={counts.projects} />
        <StatCard icon="list" title="All my tasks" value={counts.myTasks} />
        <StatCard
          icon="warning"
          title="Overdue"
          value={counts.overdue}
          isWarning={counts.overdue > 0}
        />
      </Flex>

      <Row gutter={[20, 20]}>
        <Col xs={24} xl={15}>
          <Flex vertical gap={20}>
            {projects.items.length === 0 && (
              <Card>
                <Empty
                  description={
                    search
                      ? 'No project matches your search'
                      : 'No projects yet. Create your first one.'
                  }
                />
              </Card>
            )}
            {projects.items.map((project) => (
              <ProjectCard key={project.id} project={project} onPin={() => handlePin(project)} />
            ))}
            <ShowMore
              shown={projects.items.length}
              total={projects.total}
              onShowMore={() => setLimit(limit + PAGE_SIZE)}
            />
          </Flex>
        </Col>
        <Col xs={24} xl={9}>
          <MyTasksPanel tasks={myTasks} onChanged={reload} />
        </Col>
      </Row>

      {isFormOpen && <ProjectForm onClose={() => setIsFormOpen(false)} onSaved={reload} />}
    </Flex>
  );
}
