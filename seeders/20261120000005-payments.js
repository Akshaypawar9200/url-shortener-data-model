'use strict';

// Transaction IDs are synthetic placeholders, not real gateway references.
const TXNS = ['demo_txn_monthly_001', 'demo_txn_yearly_001', 'demo_txn_expired_001', 'demo_txn_failed_001'];
const DAY = 24 * 60 * 60 * 1000;

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const rows = await queryInterface.sequelize.query(
      `SELECT s.id AS "subscriptionId", s."userId", s.status, p.name AS "planName", p.price, u.email
         FROM subscriptions s
         JOIN plans p ON p.id = s."planId"
         JOIN users u ON u.id = s."userId"
        WHERE u.email IN (:emails)`,
      { replacements: { emails: ['monthly.user@example.com', 'yearly.user@example.com', 'expired.user@example.com'] }, type: Sequelize.QueryTypes.SELECT }
    );
    const find = (email, status) => rows.find((r) => r.email === email && r.status === status);
    const now = new Date();

    const monthly = find('monthly.user@example.com', 'active');
    const yearly = find('yearly.user@example.com', 'active');
    const expired = find('expired.user@example.com', 'expired');
    const pending = find('expired.user@example.com', 'pending');

    await queryInterface.bulkInsert('payments', [
      { userId: monthly.userId, subscriptionId: monthly.subscriptionId, amount: monthly.price, paymentGateway: 'Stripe',
        transactionId: TXNS[0], status: 'success', paidAt: new Date(now - 10 * DAY), createdAt: new Date(now - 10 * DAY) },
      { userId: yearly.userId, subscriptionId: yearly.subscriptionId, amount: yearly.price, paymentGateway: 'Razorpay',
        transactionId: TXNS[1], status: 'success', paidAt: new Date(now - 30 * DAY), createdAt: new Date(now - 30 * DAY) },
      { userId: expired.userId, subscriptionId: expired.subscriptionId, amount: expired.price, paymentGateway: 'Stripe',
        transactionId: TXNS[2], status: 'success', paidAt: new Date(now - 60 * DAY), createdAt: new Date(now - 60 * DAY) },
      // Failed attempt tied to the abandoned pending subscription.
      { userId: pending.userId, subscriptionId: pending.subscriptionId, amount: pending.price, paymentGateway: 'Stripe',
        transactionId: TXNS[3], status: 'failed', paidAt: null, createdAt: now },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('payments', { transactionId: { [Sequelize.Op.in]: TXNS } });
  },
};
