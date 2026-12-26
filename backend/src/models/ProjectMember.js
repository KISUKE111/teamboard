const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// One row means "this user is in this project".
// The two ids together are the primary key, so a user cannot join twice.
const ProjectMember = sequelize.define(
  'ProjectMember',
  {
    projectId: { type: DataTypes.INTEGER, primaryKey: true },
    userId: { type: DataTypes.INTEGER, primaryKey: true },
  },
  // The creation time column is called joined_at in this table.
  { tableName: 'project_members', createdAt: 'joinedAt', updatedAt: false }
);

module.exports = ProjectMember;
