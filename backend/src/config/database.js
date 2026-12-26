const { Sequelize } = require('sequelize');

// The values come from the .env file, so no password is written in code.
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    // JavaScript uses ownerId, MySQL uses owner_id. This converts between them.
    define: { underscored: true },
  }
);

module.exports = sequelize;
