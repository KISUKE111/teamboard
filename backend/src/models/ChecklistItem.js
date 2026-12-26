const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// One small step inside a task.
const ChecklistItem = sequelize.define(
  'ChecklistItem',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    taskId: { type: DataTypes.INTEGER, allowNull: false },
    title: { type: DataTypes.STRING(120), allowNull: false },
    isDone: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: 'checklist_items', timestamps: false }
);

module.exports = ChecklistItem;
