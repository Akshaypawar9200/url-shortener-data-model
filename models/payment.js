'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {
    static STATUSES = ['pending', 'success', 'failed', 'refunded'];

    static associate(models) {
      Payment.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      Payment.belongsTo(models.Subscription, { foreignKey: 'subscriptionId', as: 'subscription' });
    }
  }

  Payment.init(
    {
      userId: { type: DataTypes.INTEGER, allowNull: false },
      subscriptionId: { type: DataTypes.INTEGER, allowNull: false },
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: { min: 0 },
        get() { const v = this.getDataValue('amount'); return v === null ? null : Number(v); },
      },
      paymentGateway: { type: DataTypes.STRING(50), allowNull: false },
      transactionId: { type: DataTypes.STRING(255), allowNull: true, unique: true },
      status: {
        type: DataTypes.ENUM('pending', 'success', 'failed', 'refunded'),
        allowNull: false,
        defaultValue: 'pending',
      },
      paidAt: { type: DataTypes.DATE, allowNull: true },
    },
    // Spec defines createdAt only for payments.
    { sequelize, modelName: 'Payment', tableName: 'payments', timestamps: true, updatedAt: false }
  );

  return Payment;
};
