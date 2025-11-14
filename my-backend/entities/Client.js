const Sequelize = require('sequelize');
const db = require('../dbConfig.js');

const Client = db.sq.define('client', {
    client_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    user_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'client',
    schema: 'public',
    timestamps: false
});

module.exports = Client;
