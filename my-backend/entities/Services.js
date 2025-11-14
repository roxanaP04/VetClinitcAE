const db = require('../dbConfig.js');
const Sequelize = require('sequelize');

const Services = db.sq.define('services', {
    service_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    servicename: {
        type: Sequelize.STRING,
        allowNull: false
    },
    servicetitledesc: {
        type: Sequelize.STRING,
        allowNull: false
    },
    servicedesc: {
        type: Sequelize.STRING,
        allowNull: false
    }
}, {
    tableName: 'services',
    schema: 'public',
    timestamps: false
});

module.exports = Services;