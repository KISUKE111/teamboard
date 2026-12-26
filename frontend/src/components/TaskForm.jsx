import { Form, Input, Modal, Select } from 'antd';
import { useState } from 'react';
import { createTask, updateTask } from '../api/teamboardApi.js';
import runAction from './runAction.js';
import { PRIORITY_OPTIONS } from './taskOptions.js';

// Pop-up to create a task, or to edit one when "task" is given.
export default function TaskForm({ projectId, task, members, labels, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [isSaving, setIsSaving] = useState(false);

  const initialValues = task
    ? {
        ...task,
        assigneeId: task.assignee?.id,
        labels: task.labels.map((label) => label.name),
      }
    : { priority: 'medium', labels: [] };

  async function handleSave(values) {
    // An empty select gives undefined. The API needs null to unassign the task.
    const data = { ...values, assigneeId: values.assigneeId ?? null };
    setIsSaving(true);
    const isSaved = await runAction(() =>
      task ? updateTask(task.id, data) : createTask(projectId, data)
    );
    setIsSaving(false);
    if (isSaved) {
      onSaved();
      onClose();
    }
  }

  return (
    <Modal
      open
      title={task ? 'Edit task' : 'New task'}
      okText="Save"
      confirmLoading={isSaving}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form form={form} layout="vertical" initialValues={initialValues} onFinish={handleSave}>
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, whitespace: true, message: 'Please enter a title' }]}
        >
          <Input maxLength={120} />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={3} maxLength={10000} />
        </Form.Item>
        <Form.Item name="assigneeId" label="Assignee">
          <Select
            allowClear
            placeholder="Nobody"
            options={members.map((member) => ({ value: member.id, label: member.name }))}
          />
        </Form.Item>
        <Form.Item name="priority" label="Priority">
          <Select options={PRIORITY_OPTIONS} />
        </Form.Item>
        <Form.Item name="labels" label="Labels">
          {/* "tags" lets the user pick a label or type a new one. */}
          <Select
            mode="tags"
            placeholder="Type a label and press Enter"
            options={labels.map((label) => ({ value: label.name, label: label.name }))}
          />
        </Form.Item>
        <Form.Item
          name="dueDate"
          label="Due date"
          rules={[{ required: true, message: 'Please choose a due date' }]}
        >
          <Input type="date" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
