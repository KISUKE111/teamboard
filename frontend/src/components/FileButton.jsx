import { Button, Upload, message } from 'antd';
import { submitFile } from '../api/teamboardApi.js';
import runAction from './runAction.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB, the server checks this too

// A button that lets the user pick a file and submits it.
// "target" says if the file belongs to a task or is a new version of another file.
export default function FileButton({ projectId, target, onSubmitted, children, ...buttonProps }) {
  async function handleSubmit(file) {
    if (file.size > MAX_FILE_SIZE) {
      message.error('A file can have at most 5 MB');
      return;
    }
    if (await runAction(() => submitFile(projectId, file, target))) {
      message.success('File submitted');
      onSubmitted();
    }
  }

  // Returning false stops Ant Design's own upload, because we send the file with Axios.
  function handleBeforeUpload(file) {
    handleSubmit(file);
    return false;
  }

  return (
    <Upload showUploadList={false} beforeUpload={handleBeforeUpload}>
      <Button {...buttonProps}>{children}</Button>
    </Upload>
  );
}
