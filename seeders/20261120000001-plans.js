'use strict';

// Prices are PLACEHOLDER assumptions (USD) - replace with real pricing before production.
const now = () => new Date();

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('plans', [
      { name: 'Free',        price: 0.0,   durationInDays: 0,   urlLimit: 5,  isActive: true, createdAt: now(), updatedAt: now() },
      { name: 'Monthly',     price: 5.0,   durationInDays: 30,  urlLimit: -1, isActive: true, createdAt: now(), updatedAt: now() },
      { name: 'Half-Yearly', price: 25.0,  durationInDays: 180, urlLimit: -1, isActive: true, createdAt: now(), updatedAt: now() },
      { name: 'Yearly',      price: 45.0,  durationInDays: 365, urlLimit: -1, isActive: true, createdAt: now(), updatedAt: now() },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('plans', { name: { [Sequelize.Op.in]: ['Free', 'Monthly', 'Half-Yearly', 'Yearly'] } });
  },
};
