import { Tag } from 'antd';
import Icon from './Icon.jsx';
import { PRIORITY_COLORS } from './taskOptions.js';

const LABEL_COLORS = ['magenta', 'geekblue', 'cyan', 'purple', 'volcano', 'gold'];

// The priority, warnings, checklist count and labels of one task.
export default function TaskTags({ task }) {
  const { checklist } = task;

  return (
    <div>
      <Tag color={PRIORITY_COLORS[task.priority]}>{task.priority}</Tag>
      {task.isOverdue && (
        <Tag color="red">
          <Icon name="warning" size={12} /> Overdue
        </Tag>
      )}
      {task.needsUpdate && (
        <Tag>
          <Icon name="clock" size={12} /> Not updated today
        </Tag>
      )}
      {checklist.total > 0 && (
        <Tag>
          <Icon name="check" size={12} /> {checklist.done}/{checklist.total} steps
        </Tag>
      )}
      {task.labels.map((label) => (
        // The id decides the color, so a label has the same color everywhere.
        <Tag key={label.id} color={LABEL_COLORS[label.id % LABEL_COLORS.length]}>
          {label.name}
        </Tag>
      ))}
    </div>
  );
}
