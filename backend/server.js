const env = require('./src/config/env');
const app = require('./src/app');
const prisma = require('./src/lib/prisma');
const { seedDatabase } = require('./prisma/seed');

async function startServer() {
  try {
    await prisma.$connect();

    const seedResult = await seedDatabase();
    if (seedResult.revokedLegacyCount > 0) {
      console.log(
        `Revoked ${seedResult.revokedLegacyCount} legacy demo account(s)`
      );
    }
    const syncedCount = seedResult.accounts.filter(
      (acc) => acc.status !== 'unchanged'
    ).length;
    if (syncedCount > 0) {
      console.log(`Synced ${syncedCount} private core account(s)`);
    }

    const server = app.listen(env.port, () => {
      console.log(`Campus Care backend running on http://localhost:${env.port}`);
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}, shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Failed to start server:', err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();
