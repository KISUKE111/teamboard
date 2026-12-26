const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// A tag such as "bug". Each project has its own labels.
const Label = sequelize.define(
  'Label',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING(30), allowNull: false },
  },
  { tableName: 'labels', timestamps: false }
);

module.exports = Label;
