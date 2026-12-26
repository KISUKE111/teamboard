import { Form, Input, Modal } from 'antd';
import { useState } from 'react';
import { createProject, updateProject } from '../api/teamboardApi.js';
import runAction from './runAction.js';

// Pop-up to create a project, or to edit one when "project" is given.
export default function ProjectForm({ project, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave(values) {
    setIsSaving(true);
    const isSaved = await runAction(() =>
      project ? updateProject(project.id, values) : createProject(values)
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
      title={project ? 'Edit project' : 'New project'}
      okText="Save"
      confirmLoading={isSaving}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form form={form} layout="vertical" initialValues={project} onFinish={handleSave}>
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, whitespace: true, message: 'Please enter a name' }]}
        >
          <Input maxLength={100} />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={3} maxLength={10000} />
        </Form.Item>
        <Form.Item
          name="deadline"
          label="Deadline"
          rules={[{ required: true, message: 'Please choose a deadline' }]}
        >
          <Input type="date" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
