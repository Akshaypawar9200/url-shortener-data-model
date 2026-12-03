'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Url extends Model {
    static associate(models) {
      // Owned by the user, deliberately NOT linked to a subscription.
      Url.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    }
  }

  Url.init(
    {
      userId: { type: DataTypes.INTEGER, allowNull: false },
      originalUrl: { type: DataTypes.TEXT, allowNull: false, validate: { isUrl: true } },
      shortCode: { type: DataTypes.STRING(32), allowNull: false, unique: true },
      clickCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      expiresAt: { type: DataTypes.DATE, allowNull: true },
    },
    { sequelize, modelName: 'Url', tableName: 'urls', timestamps: true }
  );

  return Url;
};
