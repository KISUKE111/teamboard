import { Form, Input, Modal } from 'antd';
import { rejectSubmission } from '../api/teamboardApi.js';
import runAction from './runAction.js';

// Pop-up where the admin writes why a file is rejected. The member can read the reason.
export default function RejectForm({ submission, onClose, onSaved }) {
  const [form] = Form.useForm();

  async function handleReject({ reason }) {
    if (await runAction(() => rejectSubmission(submission.id, reason))) {
      onSaved();
      onClose();
    }
  }

  return (
    <Modal
      open
      title={`Reject ${submission.fileName}`}
      okText="Reject file"
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form form={form} layout="vertical" onFinish={handleReject}>
        <Form.Item
          name="reason"
          label="What should the member change?"
          rules={[{ required: true, whitespace: true, message: 'Please write a reason' }]}
        >
          <Input.TextArea rows={3} maxLength={300} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
