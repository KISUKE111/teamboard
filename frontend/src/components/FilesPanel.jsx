import { Flex } from 'antd';
import { getSubmissions } from '../api/teamboardApi.js';
import FileButton from './FileButton.jsx';
import Icon from './Icon.jsx';
import PageState from './PageState.jsx';
import SubmissionTable from './SubmissionTable.jsx';
import useLoad from './useLoad.js';

// The files of a project, or only the files of one task when "taskId" is given.
export default function FilesPanel({ projectId, taskId }) {
  const { data, error, reload } = useLoad(
    () => getSubmissions(projectId, taskId),
    [projectId, taskId]
  );

  if (error || !data) {
    return <PageState error={error} onRetry={reload} />;
  }
  return (
    <Flex vertical gap="middle">
      <FileButton
        type="primary"
        shape="round"
        icon={<Icon name="upload" />}
        projectId={projectId}
        target={{ taskId }}
        onSubmitted={reload}
      >
        Submit a file
      </FileButton>
      <SubmissionTable submissions={data} showTask={!taskId} onChanged={reload} />
    </Flex>
  );
}
