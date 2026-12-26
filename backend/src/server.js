const app = require('./app');
const sequelize = require('./config/database');

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing in .env');
    }
    // authenticate() runs a tiny test query to prove the connection works.
    await sequelize.authenticate();
    console.log('Database connected');

    app.listen(process.env.PORT, (error) => {
      if (error) {
        throw error; // for example: the port is already in use
      }
      console.log(`API running on http://localhost:${process.env.PORT}`);
    });
  } catch (error) {
    console.error('Server could not start:', error.message);
    process.exit(1);
  }
}

startServer();
