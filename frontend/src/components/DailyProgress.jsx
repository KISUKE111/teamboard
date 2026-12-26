import { Button, Card, Empty, Flex, InputNumber, Progress, Typography } from 'antd';
import { useState } from 'react';
import { setTaskProgress } from '../api/teamboardApi.js';
import PanelTitle from './PanelTitle.jsx';
import runAction from './runAction.js';

// The progress bar of one task, a field to set today's value, and the earlier days.
export default function DailyProgress({ task, entries, onSaved }) {
  const [percent, setPercent] = useState(task.progress);

  async function handleSave() {
    if (await runAction(() => setTaskProgress(task.id, percent))) {
      onSaved();
    }
  }

  return (
    <Card title={<PanelTitle icon="clock">Daily progress</PanelTitle>}>
      <Flex vertical gap="small">
        <Progress percent={task.progress} />
        <Flex align="center" gap="small" wrap="wrap">
          <Typography.Text>Progress today (%)</Typography.Text>
          <InputNumber
            aria-label="Progress today"
            min={0}
            max={100}
            precision={0}
            value={percent}
            onChange={setPercent}
          />
          <Button type="primary" onClick={handleSave}>
            Save
          </Button>
        </Flex>
        {entries.length === 0 && (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No progress saved yet" />
        )}
        {entries.map((entry) => (
          <Typography.Text key={entry.date} type="secondary">
            {entry.date}: {entry.percent}% by {entry.member.name}
          </Typography.Text>
        ))}
      </Flex>
    </Card>
  );
}
