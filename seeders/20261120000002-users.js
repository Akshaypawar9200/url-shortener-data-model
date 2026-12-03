'use strict';
const bcrypt = require('bcryptjs');

// Synthetic demo users only (example.com is reserved for documentation).
// Password for ALL seeded users comes from SEED_USER_PASSWORD, falling back to a
// dev-only placeholder. Never use seeded accounts outside local/dev environments.
const DEMO_EMAILS = [
  'free.user@example.com',
  'monthly.user@example.com',
  'yearly.user@example.com',
  'expired.user@example.com',
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    const hash = await bcrypt.hash(process.env.SEED_USER_PASSWORD || 'ChangeMe-Dev-Only-123!', 10);
    const now = new Date();
    await queryInterface.bulkInsert('users', [
      {
        name: 'Free User (demo)',
        email: DEMO_EMAILS[0],
        password: hash,
        freeUrlsUsed: 2,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Monthly User (demo)',
        email: DEMO_EMAILS[1],
        password: hash,
        freeUrlsUsed: 0,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Yearly User (demo)',
        email: DEMO_EMAILS[2],
        password: hash,
        freeUrlsUsed: 5,
        createdAt: now,
        updatedAt: now,
      },
      // Subscription expired; has used 3 of 5 free URLs, so 2 free remain.
      {
        name: 'Expired User (demo)',
        email: DEMO_EMAILS[3],
        password: hash,
        freeUrlsUsed: 3,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', { email: { [Sequelize.Op.in]: DEMO_EMAILS } });
  },
};
