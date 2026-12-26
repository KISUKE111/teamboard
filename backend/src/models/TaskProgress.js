const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// One row is the progress of one task on one day.
// The task and the date together are the key, so each day has one value.
const TaskProgress = sequelize.define(
  'TaskProgress',
  {
    taskId: { type: DataTypes.INTEGER, primaryKey: true },
    progressDate: { type: DataTypes.DATEONLY, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false }, // who set the value last
    percent: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
  },
  { tableName: 'task_progress', timestamps: false }
);

module.exports = TaskProgress;
