const db = require('../dbConfig.js');
const Sequelize = require('sequelize');

const Pet = db.sq.define('pet', {
    pet_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    name: {
        type: Sequelize.STRING,
        allowNull: false
    },
    age: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    species: {
        type: Sequelize.STRING,
        allowNull: false
    },
    breed: {
        type: Sequelize.STRING,
        allowNull: false
    },
    sex: {
        type: Sequelize.STRING,
        allowNull: false
    },
    client_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'pet',
    schema: 'public',
    timestamps: false
});

module.exports = Pet;