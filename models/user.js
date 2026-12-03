'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Subscription, { foreignKey: 'userId', as: 'subscriptions' });
      User.hasMany(models.Url, { foreignKey: 'userId', as: 'urls' });
      User.hasMany(models.Payment, { foreignKey: 'userId', as: 'payments' });
    }

    // Never leak the password hash in API responses.
    toJSON() {
      const values = { ...this.get() };
      delete values.password;
      return values;
    }
  }

  User.init(
    {
      name: { type: DataTypes.STRING(150), allowNull: false, validate: { notEmpty: true } },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
        set(value) { this.setDataValue('email', String(value).trim().toLowerCase()); },
      },
      password: { type: DataTypes.STRING(255), allowNull: false }, // hash only
      freeUrlsUsed: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { sequelize, modelName: 'User', tableName: 'users', timestamps: true }
  );

  return User;
};
