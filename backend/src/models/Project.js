const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Project = sequelize.define(
  'Project',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    ownerId: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT },
    deadline: { type: DataTypes.DATEONLY, allowNull: false }, // 'YYYY-MM-DD'
  },
  { tableName: 'projects', updatedAt: false }
);

module.exports = Project;
