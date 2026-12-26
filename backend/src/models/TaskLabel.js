const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// One row means "this task has this label". It joins tasks and labels (many-to-many).
const TaskLabel = sequelize.define(
  'TaskLabel',
  {
    taskId: { type: DataTypes.INTEGER, primaryKey: true },
    labelId: { type: DataTypes.INTEGER, primaryKey: true },
  },
  { tableName: 'task_labels', timestamps: false }
);

module.exports = TaskLabel;
