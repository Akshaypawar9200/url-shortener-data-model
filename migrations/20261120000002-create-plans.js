'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('plans', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      name: { type: Sequelize.STRING(100), allowNull: false, unique: true }, // Free, Monthly, Half-Yearly, Yearly
      price: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      durationInDays: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 }, // 0 = lifetime free; 30/180/365 paid
      urlLimit: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 5 }, // -1 = unlimited
      isActive: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('plans');
  },
};
