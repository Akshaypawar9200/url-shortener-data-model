'use strict';

const EMAILS = ['free.user@example.com', 'monthly.user@example.com', 'yearly.user@example.com', 'expired.user@example.com'];

// Synthetic destinations on reserved example domains.
const SEED = [
  ['free.user@example.com',    'https://example.com/docs/getting-started',   'demo001', 12],
  ['free.user@example.com',    'https://example.com/blog/hello-world',        'demo002', 3],
  ['monthly.user@example.com', 'https://example.org/products/widget?ref=ad',  'demo003', 87],
  ['monthly.user@example.com', 'https://example.org/pricing',                 'demo004', 41],
  ['monthly.user@example.com', 'https://example.org/contact',                 'demo005', 5],
  ['yearly.user@example.com',  'https://example.net/campaign/spring',         'demo006', 230],
  ['expired.user@example.com', 'https://example.com/old-promo',               'demo007', 19],
  ['expired.user@example.com', 'https://example.com/whitepaper.pdf',          'demo008', 64],
  ['expired.user@example.com', 'https://example.com/event',                   'demo009', 8],
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const users = await queryInterface.sequelize.query(
      `SELECT id, email FROM users WHERE email IN (:emails)`,
      { replacements: { emails: EMAILS }, type: Sequelize.QueryTypes.SELECT }
    );
    const byEmail = Object.fromEntries(users.map((u) => [u.email, u.id]));
    const now = new Date();

    await queryInterface.bulkInsert('urls', SEED.map(([email, originalUrl, shortCode, clickCount]) => ({
      userId: byEmail[email], originalUrl, shortCode, clickCount, expiresAt: null, createdAt: now, updatedAt: now,
    })));
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('urls', { shortCode: { [Sequelize.Op.in]: SEED.map((s) => s[2]) } });
  },
};
