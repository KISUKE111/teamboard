import { Card, Empty, Timeline, Typography } from 'antd';
import { getActivity } from '../api/teamboardApi.js';
import PageState from './PageState.jsx';
import useLoad from './useLoad.js';

// The last 50 changes in one project, newest first.
export default function ActivityPanel({ projectId }) {
  const { data, error, reload } = useLoad(() => getActivity(projectId), [projectId]);

  if (error || !data) {
    return <PageState error={error} onRetry={reload} />;
  }
  if (data.length === 0) {
    return <Empty description="Nothing has changed yet" />;
  }

  const items = data.map((activity) => ({
    key: activity.id,
    children: (
      <>
        <Typography.Text strong>{activity.user.name}</Typography.Text> {activity.message}
        <br />
        <Typography.Text type="secondary">
          {new Date(activity.createdAt).toLocaleString()}
        </Typography.Text>
      </>
    ),
  }));
  return (
    <Card>
      <Timeline items={items} />
    </Card>
  );
}
