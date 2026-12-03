'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Subscription extends Model {
    static STATUSES = ['pending', 'active', 'expired', 'cancelled'];

    static associate(models) {
      Subscription.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      Subscription.belongsTo(models.Plan, { foreignKey: 'planId', as: 'plan' });
      Subscription.hasMany(models.Payment, { foreignKey: 'subscriptionId', as: 'payments' });
    }

    // Active status AND not past its end date (guards against a missed expiry job).
    get isCurrentlyActive() {
      return this.status === 'active' && !!this.endDate && this.endDate > new Date();
    }
  }

  Subscription.init(
    {
      userId: { type: DataTypes.INTEGER, allowNull: false },
      planId: { type: DataTypes.INTEGER, allowNull: false },
      status: {
        type: DataTypes.ENUM('pending', 'active', 'expired', 'cancelled'),
        allowNull: false,
        defaultValue: 'pending',
      },
      startDate: { type: DataTypes.DATE, allowNull: true },
      endDate: { type: DataTypes.DATE, allowNull: true },
    },
    { sequelize, modelName: 'Subscription', tableName: 'subscriptions', timestamps: true }
  );

  return Subscription;
};
