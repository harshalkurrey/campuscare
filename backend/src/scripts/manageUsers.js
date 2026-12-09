require('../config/env');
const prisma = require('../lib/prisma');
const {
  cleanupNonEssentialUsers,
  rotateUserTokens,
} = require('../utils/userMaintenance');

function parseArgs(argv) {
  const [, , command = 'help', ...rest] = argv;
  const flags = {
    all: false,
    allNonCore: false,
    dryRun: false,
    email: null,
    emails: [],
  };

  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    if (arg === '--all') flags.all = true;
    else if (arg === '--all-non-core') flags.allNonCore = true;
    else if (arg === '--dry-run') flags.dryRun = true;
    else if (arg === '--email' && rest[i + 1]) {
      const val = rest[i + 1].trim();
      flags.email = val;
      flags.emails.push(val);
      i += 1;
    }
  }

  return { command, flags };
}

async function main() {
  const { command, flags } = parseArgs(process.argv);

  if (command === 'cleanup-test-users') {
    const res = await cleanupNonEssentialUsers({
      emails: flags.emails,
      includeLegacy: true,
      includeTestPatterns: true,
      allNonCore: flags.allNonCore,
      dryRun: flags.dryRun,
    });
    console.log('User cleanup result:', res);
    return;
  }

  if (command === 'rotate-tokens') {
    const res = await rotateUserTokens({
      email: flags.email || undefined,
      all: flags.all || !flags.email,
    });
    console.log('Token rotation result:', res);
    return;
  }

  console.log(
    [
      'Campus Care User & Session Maintenance CLI',
      '',
      'Usage:',
      '  node src/scripts/manageUsers.js cleanup-test-users [--dry-run] [--all-non-core] [--email user@domain.com]',
      '  node src/scripts/manageUsers.js rotate-tokens [--all | --email user@domain.com]',
    ].join('\n')
  );
}

main()
  .catch((err) => {
    console.error('Maintenance command failed:', err.message || err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
