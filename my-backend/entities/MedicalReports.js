const db= require('../dbConfig.js');
const Sequelize = require('sequelize');

const MedicalReports = db.sq.define('medicalreports', {
    report_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    report: {
        type: Sequelize.TEXT,
        allowNull: false
    },
    consultation_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    vet_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    pet_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'medicalreports',
    schema: 'public',
    timestamps: false
});

module.exports = MedicalReports;
