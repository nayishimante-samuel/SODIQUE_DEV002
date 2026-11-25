const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/prisma');

async function start() {
  try {
    await prisma.$connect();
    app.listen(env.port, () => {
      console.log(`SAMUEL EDUCATION HUB API listening on port ${env.port} (${env.nodeEnv}).`);
      if (!env.cloudinary.enabled) {
        console.log('Cloudinary is not configured. Uploads are stored locally in backend/uploads for development.');
      }
    });
  } catch (error) {
    console.error('Unable to start the API:', error.message);
    process.exit(1);
  }
}

start();

const shutdown = async (signal) => {
  console.log(`${signal} received. Closing server...`);
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});
