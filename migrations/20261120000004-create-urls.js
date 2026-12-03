'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('urls', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        // URL ownership belongs to the user, not to a subscription,
        // so URLs survive subscription expiry.
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      originalUrl: { type: Sequelize.TEXT, allowNull: false },
      shortCode: { type: Sequelize.STRING(32), allowNull: false, unique: true },
      clickCount: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      expiresAt: { type: Sequelize.DATE, allowNull: true }, // optional URL expiry
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.addIndex('urls', ['userId'], { name: 'idx_urls_user' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('urls');
  },
};
