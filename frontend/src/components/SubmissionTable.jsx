import { Button, Flex, Popconfirm, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getUser } from '../api/session.js';
import { confirmSubmission, deleteSubmission, downloadFile } from '../api/teamboardApi.js';
import FileButton from './FileButton.jsx';
import Icon from './Icon.jsx';
import RejectForm from './RejectForm.jsx';
import runAction from './runAction.js';

const STATUS_TAG_COLORS = { submitted: 'blue', confirmed: 'green', rejected: 'red' };

// The download needs our token, so a normal link would not work.
// We load the file with Axios and then click a hidden link to save it.
async function saveFile(submission) {
  const file = await downloadFile(submission.id);
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = submission.fileName;
  link.click();
  URL.revokeObjectURL(url);
}

// Makes one row for each file: the newest version, with the older versions inside.
// The server sends the newest first, so the first one we meet is the newest version.
function groupVersions(submissions) {
  const files = new Map();
  for (const submission of submissions) {
    const firstId = submission.originalId ?? submission.id;
    if (files.has(firstId)) {
      files.get(firstId).olderVersions.push(submission);
    } else {
      files.set(firstId, { ...submission, firstId, olderVersions: [] });
    }
  }
  return [...files.values()];
}

function FileStatus({ submission }) {
  return (
    <>
      <Tag color={STATUS_TAG_COLORS[submission.status]}>{submission.status}</Tag>
      {submission.rejectReason && (
        <Typography.Text type="danger">{submission.rejectReason}</Typography.Text>
      )}
    </>
  );
}

function DownloadButton({ submission }) {
  return (
    <Button
      size="small"
      icon={<Icon name="download" size={14} />}
      onClick={() => runAction(() => saveFile(submission))}
    >
      Download
    </Button>
  );
}

function OlderVersions({ file }) {
  return (
    <Flex vertical gap="small">
      {file.olderVersions.map((submission) => (
        <Flex key={submission.id} align="center" gap="small">
          <span>
            Version {submission.version}: {submission.fileName}
          </span>
          <FileStatus submission={submission} />
          <DownloadButton submission={submission} />
        </Flex>
      ))}
    </Flex>
  );
}

// The list of files for the project, task and admin pages.
export default function SubmissionTable({ submissions, showProject, showTask, onChanged }) {
  const [fileToReject, setFileToReject] = useState(null);
  const user = getUser();

  async function handleConfirm(id) {
    if (await runAction(() => confirmSubmission(id))) {
      onChanged();
    }
  }

  async function handleDelete(id) {
    if (await runAction(() => deleteSubmission(id))) {
      onChanged();
    }
  }

  const columns = [
    {
      title: 'File',
      dataIndex: 'fileName',
      render: (fileName, file) => (
        <>
          <Icon name="file" /> {fileName} <Typography.Text type="secondary">v{file.version}</Typography.Text>
        </>
      ),
    },
    { title: 'Member', dataIndex: ['member', 'name'] },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      render: (createdAt) => new Date(createdAt).toLocaleDateString(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (_, file) => <FileStatus submission={file} />,
    },
    {
      title: 'Action',
      render: (_, file) => (
        <Flex gap="small" wrap="wrap">
          <DownloadButton submission={file} />
          {user.role === 'admin' && file.status === 'submitted' && (
            <>
              <Button
                size="small"
                type="primary"
                icon={<Icon name="check" size={14} />}
                onClick={() => handleConfirm(file.id)}
              >
                Confirm
              </Button>
              <Button
                size="small"
                icon={<Icon name="cross" size={14} />}
                onClick={() => setFileToReject(file)}
              >
                Reject
              </Button>
            </>
          )}
          {file.member.id === user.id && (
            <FileButton
              size="small"
              icon={<Icon name="upload" size={14} />}
              projectId={file.project.id}
              target={{ originalId: file.firstId }}
              onSubmitted={onChanged}
            >
              New version
            </FileButton>
          )}
          {user.role === 'admin' && (
            <Popconfirm
              title="Delete this file and all its versions? You cannot undo this."
              onConfirm={() => handleDelete(file.id)}
            >
              <Button size="small" danger icon={<Icon name="trash" size={14} />}>
                Delete
              </Button>
            </Popconfirm>
          )}
        </Flex>
      ),
    },
  ];
  if (showTask) {
    columns.splice(1, 0, {
      title: 'Task',
      dataIndex: 'task',
      render: (task) => (task ? <Link to={`/tasks/${task.id}`}>{task.title}</Link> : 'Whole project'),
    });
  }
  if (showProject) {
    columns.unshift({ title: 'Project', dataIndex: ['project', 'name'] });
  }

  return (
    <>
      <Table
        rowKey="firstId"
        columns={columns}
        dataSource={groupVersions(submissions)}
        locale={{ emptyText: 'No files submitted yet' }}
        scroll={{ x: 'max-content' }}
        expandable={{
          expandedRowRender: (file) => <OlderVersions file={file} />,
          rowExpandable: (file) => file.olderVersions.length > 0,
        }}
      />
      {fileToReject && (
        <RejectForm
          submission={fileToReject}
          onClose={() => setFileToReject(null)}
          onSaved={onChanged}
        />
      )}
    </>
  );
}
