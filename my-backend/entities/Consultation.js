const db = require('../dbConfig.js');
const Sequelize = require('sequelize');

const Consultation = db.sq.define('consultation', {
    consultation_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    date: {
        type: Sequelize.DATEONLY,
        allowNull: false
    },
    hour: {
        type: Sequelize.TIME,
        allowNull: false
    },
    vet_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    pet_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    service_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    isconfirmed: {
        type: Sequelize.BOOLEAN,
        allowNull: false
    },
    hasreport: {
        type: Sequelize.BOOLEAN,
        allowNull: false
    }
}, {
    tableName: 'consultation',
    schema: 'public',
    timestamps: false
});

module.exports = Consultation;

