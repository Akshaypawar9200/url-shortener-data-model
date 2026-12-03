'use strict';

const DAY = 24 * 60 * 60 * 1000;
const addDays = (d, n) => new Date(d.getTime() + n * DAY);

async function idMap(queryInterface, Sequelize, table, col, values) {
  const rows = await queryInterface.sequelize.query(
    `SELECT id, ${col} AS k FROM ${table} WHERE ${col} IN (:values)`,
    { replacements: { values }, type: Sequelize.QueryTypes.SELECT }
  );
  return Object.fromEntries(rows.map((r) => [r.k, r.id]));
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const users = await idMap(queryInterface, Sequelize, 'users', 'email',
      ['monthly.user@example.com', 'yearly.user@example.com', 'expired.user@example.com']);
    const plans = await idMap(queryInterface, Sequelize, 'plans', 'name', ['Monthly', 'Yearly']);
    const now = new Date();

    await queryInterface.bulkInsert('subscriptions', [
      // Active monthly: started 10 days ago.
      { userId: users['monthly.user@example.com'], planId: plans.Monthly, status: 'active',
        startDate: addDays(now, -10), endDate: addDays(now, 20), createdAt: now, updatedAt: now },
      // Active yearly: started 30 days ago.
      { userId: users['yearly.user@example.com'], planId: plans.Yearly, status: 'active',
        startDate: addDays(now, -30), endDate: addDays(now, 335), createdAt: now, updatedAt: now },
      // Expired monthly: history retained; user's URLs remain theirs.
      { userId: users['expired.user@example.com'], planId: plans.Monthly, status: 'expired',
        startDate: addDays(now, -60), endDate: addDays(now, -30), createdAt: now, updatedAt: now },
      // Abandoned checkout.
      { userId: users['expired.user@example.com'], planId: plans.Monthly, status: 'pending',
        startDate: null, endDate: null, createdAt: now, updatedAt: now },
    ]);
  },

  async down(queryInterface, Sequelize) {
    const rows = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE email IN (:emails)`,
      { replacements: { emails: ['monthly.user@example.com', 'yearly.user@example.com', 'expired.user@example.com'] }, type: Sequelize.QueryTypes.SELECT }
    );
    if (rows.length) await queryInterface.bulkDelete('subscriptions', { userId: { [Sequelize.Op.in]: rows.map((r) => r.id) } });
  },
};
