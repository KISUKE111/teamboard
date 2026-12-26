const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// One row means "this user keeps this project at the top of their list".
const PinnedProject = sequelize.define(
  'PinnedProject',
  {
    userId: { type: DataTypes.INTEGER, primaryKey: true },
    projectId: { type: DataTypes.INTEGER, primaryKey: true },
  },
  { tableName: 'pinned_projects', timestamps: false }
);

module.exports = PinnedProject;
