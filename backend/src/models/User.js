const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(50), allowNull: false },
    email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false }, // bcrypt hash
    role: { type: DataTypes.ENUM('user', 'admin'), allowNull: false, defaultValue: 'user' },
    status: { type: DataTypes.ENUM('active', 'blocked'), allowNull: false, defaultValue: 'active' },
  },
  // The table has created_at but no updated_at.
  { tableName: 'users', updatedAt: false }
);

module.exports = User;
