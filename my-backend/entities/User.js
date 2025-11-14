// import db from '../dbConfig.js';
// import Sequelize from 'sequelize';
const db = require('../dbConfig.js');
const Sequelize = require('sequelize');

const User = db.sq.define('user', {
    user_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    username: {
        type: Sequelize.STRING,
        allowNull: false
    },
    name: {
        type: Sequelize.STRING,
        allowNull: false
    },
    phone: {
        type: Sequelize.STRING,
        allowNull: false
    },
    address: {
        type: Sequelize.STRING,
        allowNull: false
    },
    email: {
        type: Sequelize.STRING,
        allowNull: false
    },
    password: {
        type: Sequelize.STRING,
        allowNull: false
    },
    isvet:{
        type: Sequelize.BOOLEAN,
        allowNull: false
    }, 
    isadmin:{
        type: Sequelize.BOOLEAN,
        allowNull: false
    },
    hasaccess:{
        type: Sequelize.BOOLEAN,
        allowNull: false
    }
}, {
    tableName: 'user',
    schema: 'public',
    timestamps: false
});

module.exports = User;