const prisma = require('../src/lib/prisma');
const {
  revokeLegacyDemoAccounts,
  upsertCoreAccounts,
} = require('../src/utils/userMaintenance');

async function seedDatabase() {
  const { revokedCount } = await revokeLegacyDemoAccounts();
  const accounts = await upsertCoreAccounts();

  return {
    seeded: true,
    revokedLegacyCount: revokedCount,
    accountsCount: accounts.length,
    accounts,
  };
}

if (require.main === module) {
  seedDatabase()
    .then((result) => {
      console.log('Private account sync completed:', {
        revokedLegacyCount: result.revokedLegacyCount,
        accountsCount: result.accountsCount,
        roles: result.accounts.map((a) => `${a.role}:${a.status}`),
      });
      return prisma.$disconnect();
    })
    .catch(async (error) => {
      console.error('Seed failed:', error);
      await prisma.$disconnect();
      process.exit(1);
    });
}

module.exports = { seedDatabase };
