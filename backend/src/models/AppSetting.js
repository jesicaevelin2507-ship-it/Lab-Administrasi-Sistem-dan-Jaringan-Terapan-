const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AppSetting = sequelize.define('AppSetting', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  company_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    defaultValue: 'Daloka Travel Agent'
  },
  whatsapp_number: {
    type: DataTypes.STRING(30),
    allowNull: false,
    defaultValue: '6281234567890'
  },
  company_address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  company_email: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  invoice_footer: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'app_settings',
  underscored: true,
  createdAt: false,
  updatedAt: 'updated_at'
});

module.exports = AppSetting;

