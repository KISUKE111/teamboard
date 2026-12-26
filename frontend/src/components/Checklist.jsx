import { Button, Card, Checkbox, Empty, Flex, Form, Input } from 'antd';
import {
  createChecklistItem,
  deleteChecklistItem,
  updateChecklistItem,
} from '../api/teamboardApi.js';
import Icon from './Icon.jsx';
import PanelTitle from './PanelTitle.jsx';
import runAction from './runAction.js';

// The small steps of one task.
export default function Checklist({ taskId, items, onChanged }) {
  const [form] = Form.useForm();
  const doneCount = items.filter((item) => item.isDone).length;

  // Runs one change and loads the list again when it worked.
  async function change(action) {
    if (await runAction(action)) {
      onChanged();
    }
  }

  async function handleAdd({ title }) {
    await change(() => createChecklistItem(taskId, title));
    form.resetFields();
  }

  return (
    <Card
      title={
        <PanelTitle icon="list">
          Checklist ({doneCount} of {items.length} done)
        </PanelTitle>
      }
    >
      <Flex vertical gap="small">
        {items.length === 0 && (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Split this task into small steps"
          />
        )}
        {items.map((item) => (
          <Flex key={item.id} align="center" justify="space-between" gap="small">
            <Checkbox
              checked={item.isDone}
              onChange={(event) => change(() => updateChecklistItem(item.id, event.target.checked))}
            >
              {item.title}
            </Checkbox>
            <Button
              size="small"
              type="text"
              title="Delete this step"
              aria-label={`Delete ${item.title}`}
              icon={<Icon name="trash" size={14} />}
              onClick={() => change(() => deleteChecklistItem(item.id))}
            />
          </Flex>
        ))}
        <Form form={form} layout="inline" onFinish={handleAdd}>
          <Form.Item
            name="title"
            style={{ flex: 1 }}
            rules={[{ required: true, whitespace: true, message: 'Please write a step' }]}
          >
            <Input placeholder="Add a step" maxLength={120} />
          </Form.Item>
          <Button htmlType="submit" icon={<Icon name="plus" />}>
            Add step
          </Button>
        </Form>
      </Flex>
    </Card>
  );
}
