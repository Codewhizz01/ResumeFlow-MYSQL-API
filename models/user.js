'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
  User.hasMany(models.Document, { foreignKey: 'userId' });
  User.hasMany(models.Application, { foreignKey: 'userId' });
  User.hasMany(models.Export, { foreignKey: 'userId' });
}
  }
  User.init({
    name: DataTypes.STRING,
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    tier: DataTypes.ENUM('free', 'pro'),
    aiCredits: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};