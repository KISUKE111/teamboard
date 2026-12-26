const { Comment, User } = require('../models');
const { AppError } = require('../middleware/errors');
const { findTaskForUser } = require('./taskService');
const { canEditComment, canDeleteComment } = require('./permissions');
const { readText } = require('./validation');

const COMMENT_AUTHOR = [{ model: User, as: 'author', attributes: ['id', 'name'] }];

function toCommentResponse(comment) {
  return {
    id: comment.id,
    content: comment.content,
    createdAt: comment.createdAt,
    author: comment.author,
  };
}

async function findCommentForUser(user, commentId) {
  const comment = await Comment.findByPk(commentId, { include: COMMENT_AUTHOR });
  if (!comment) {
    throw new AppError(404, 'Comment not found');
  }
  const { project } = await findTaskForUser(user, comment.taskId);
  return { comment, project };
}

async function listComments(user, taskId) {
  await findTaskForUser(user, taskId);
  const comments = await Comment.findAll({
    where: { taskId },
    include: COMMENT_AUTHOR,
    order: [['id', 'ASC']], // ids grow, so this is oldest first
  });
  return comments.map(toCommentResponse);
}

async function createComment(user, taskId, body) {
  const { task } = await findTaskForUser(user, taskId);
  const content = readText(body.content, 'Comment', 500);
  const newComment = await Comment.create({ content, taskId: task.id, userId: user.id });
  const { comment } = await findCommentForUser(user, newComment.id);
  return toCommentResponse(comment);
}

async function updateComment(user, commentId, body) {
  const { comment } = await findCommentForUser(user, commentId);
  if (!canEditComment(user, comment)) {
    throw new AppError(403, 'Only the author or an admin can edit this comment');
  }
  await comment.update({ content: readText(body.content, 'Comment', 500) });
  return toCommentResponse(comment);
}

async function deleteComment(user, commentId) {
  const { comment, project } = await findCommentForUser(user, commentId);
  if (!canDeleteComment(user, comment, project)) {
    throw new AppError(403, 'Only the author, the project owner or an admin can do this');
  }
  await comment.destroy();
}

module.exports = { listComments, createComment, updateComment, deleteComment };
