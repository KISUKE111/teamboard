const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// A file that a member submitted to a project. The file itself is in "content".
const Submission = sequelize.define(
  'Submission',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    taskId: { type: DataTypes.INTEGER }, // null means the file is for the whole project
    originalId: { type: DataTypes.INTEGER }, // the first version, null if this is the first
    version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    fileName: { type: DataTypes.STRING, allowNull: false },
    content: { type: DataTypes.BLOB('medium'), allowNull: false },
    status: {
      type: DataTypes.ENUM('submitted', 'confirmed', 'rejected'),
      allowNull: false,
      defaultValue: 'submitted',
    },
    rejectReason: { type: DataTypes.STRING(300) },
  },
  { tableName: 'submissions', updatedAt: false }
);

module.exports = Submission;
