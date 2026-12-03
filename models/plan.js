'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Plan extends Model {
    static associate(models) {
      Plan.hasMany(models.Subscription, { foreignKey: 'planId', as: 'subscriptions' });
    }

    get isUnlimited() { return this.urlLimit === -1; }
    get isFree() { return this.durationInDays === 0; }
  }

  Plan.init(
    {
      name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
        // DECIMAL comes back as a string from MySQL; expose a Number.
        get() { const v = this.getDataValue('price'); return v === null ? null : Number(v); },
      },
      durationInDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      urlLimit: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5, validate: { min: -1 } },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { sequelize, modelName: 'Plan', tableName: 'plans', timestamps: true }
  );

  return Plan;
};
