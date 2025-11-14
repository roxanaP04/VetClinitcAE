const db = require('../dbConfig.js');
const Sequelize = require('sequelize');

const Vet = db.sq.define('vet', {
   vet_id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
   },
   user_id: {
      type: Sequelize.INTEGER,
      allowNull: false
   }
},{
   tableName: 'vet',
   schema: 'public',
   timestamps: false
});

module.exports = Vet;