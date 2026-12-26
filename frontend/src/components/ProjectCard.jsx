import { Button, Card, Flex, Typography } from 'antd';
import Icon from './Icon.jsx';
import StatusChart from './StatusChart.jsx';
import TitleLink from './TitleLink.jsx';

// One project on the dashboard. A filled pin means that the project stays at the top.
export default function ProjectCard({ project, onPin }) {
  const pinText = project.isPinned ? 'Unpin' : 'Pin';

  return (
    <Card>
      <Flex align="flex-start" gap="small">
        <div style={{ flex: 1, minWidth: 0 }}>
          <TitleLink to={`/projects/${project.id}`} size={18}>
            {project.name}
          </TitleLink>
        </div>
        <Button
          shape="circle"
          type={project.isPinned ? 'primary' : 'default'}
          title={`${pinText} this project`}
          aria-label={`${pinText} ${project.name}`}
          icon={<Icon name="pin" isFilled={project.isPinned} />}
          onClick={onPin}
        />
      </Flex>
      <Typography.Text type="secondary">
        {project.progress}% done, due {project.deadline}
      </Typography.Text>
      <div style={{ marginTop: 14 }}>
        <StatusChart counts={project.statusCounts} />
      </div>
    </Card>
  );
}
