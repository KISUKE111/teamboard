const { ChecklistItem } = require('../models');
const { AppError } = require('../middleware/errors');
const { findTaskForUser } = require('./taskService');
const { readText } = require('./validation');

function toItemResponse(item) {
  // MySQL stores true and false as 1 and 0.
  return { id: item.id, title: item.title, isDone: Boolean(item.isDone) };
}

async function findItemForUser(user, itemId) {
  const item = await ChecklistItem.findByPk(itemId);
  if (!item) {
    throw new AppError(404, 'Checklist item not found');
  }
  await findTaskForUser(user, item.taskId);
  return item;
}

async function listItems(user, taskId) {
  await findTaskForUser(user, taskId);
  const items = await ChecklistItem.findAll({ where: { taskId }, order: [['id', 'ASC']] });
  return items.map(toItemResponse);
}

async function createItem(user, taskId, body) {
  const { task } = await findTaskForUser(user, taskId);
  const title = readText(body.title, 'Checklist item', 120);
  return toItemResponse(await ChecklistItem.create({ taskId: task.id, title }));
}

async function updateItem(user, itemId, body) {
  const item = await findItemForUser(user, itemId);
  if (typeof body.isDone !== 'boolean') {
    throw new AppError(400, 'isDone must be true or false');
  }
  await item.update({ isDone: body.isDone });
  return toItemResponse(item);
}

async function deleteItem(user, itemId) {
  const item = await findItemForUser(user, itemId);
  await item.destroy();
}

module.exports = { listItems, createItem, updateItem, deleteItem };
