const db = require('../dbConfig.js');
const Sequelize = require('sequelize');



const Schedule = db.sq.define('schedule', {
    schedule_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    day: {
        type: Sequelize.DATEONLY,
        allowNull: false
    },
    starting_hours: {
        type: Sequelize.TIME,
        allowNull: false
    },
    is_busy: {
        type: Sequelize.BOOLEAN,
        allowNull: false
    },
    vet_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    consultation_id: {
        type: Sequelize.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'schedule',
    schema: 'public',
    timestamps: false
});

module.exports = Schedule;
