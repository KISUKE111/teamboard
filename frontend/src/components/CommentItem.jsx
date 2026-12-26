import { Button, Flex, Input, Popconfirm, Typography } from 'antd';
import { useState } from 'react';
import { deleteComment, updateComment } from '../api/teamboardApi.js';
import Icon from './Icon.jsx';
import runAction from './runAction.js';

export default function CommentItem({ comment, canEdit, canDelete, onChanged }) {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(comment.content);

  function startEditing() {
    setText(comment.content);
    setIsEditing(true);
  }

  async function handleSave() {
    if (await runAction(() => updateComment(comment.id, text))) {
      setIsEditing(false);
      onChanged();
    }
  }

  async function handleDelete() {
    if (await runAction(() => deleteComment(comment.id))) {
      onChanged();
    }
  }

  return (
    <div>
      <Typography.Text strong>{comment.author.name}</Typography.Text>{' '}
      <Typography.Text type="secondary">
        {new Date(comment.createdAt).toLocaleString()}
      </Typography.Text>
      {isEditing ? (
        <Flex gap="small">
          <Input
            aria-label="Edit comment"
            value={text}
            maxLength={500}
            onChange={(event) => setText(event.target.value)}
          />
          <Button type="primary" onClick={handleSave}>
            Save
          </Button>
          <Button onClick={() => setIsEditing(false)}>Cancel</Button>
        </Flex>
      ) : (
        <Flex align="center" gap="small">
          <Typography.Text style={{ flex: 1 }}>{comment.content}</Typography.Text>
          {canEdit && (
            <Button
              size="small"
              type="text"
              title="Edit"
              aria-label="Edit this comment"
              icon={<Icon name="edit" size={14} />}
              onClick={startEditing}
            />
          )}
          {canDelete && (
            <Popconfirm title="Delete this comment?" onConfirm={handleDelete}>
              <Button
                size="small"
                type="text"
                danger
                title="Delete"
                aria-label="Delete this comment"
                icon={<Icon name="trash" size={14} />}
              />
            </Popconfirm>
          )}
        </Flex>
      )}
    </div>
  );
}
