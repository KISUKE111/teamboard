const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// One line of the project history, for example: moved "Login page" to Done.
const Activity = sequelize.define(
  'Activity',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    message: { type: DataTypes.STRING(500), allowNull: false },
  },
  { tableName: 'activities', updatedAt: false }
);

module.exports = Activity;
