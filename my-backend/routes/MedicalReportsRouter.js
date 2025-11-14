const express = require('express');
const record = require('../entities/MedicalReports.js'); 
const { verifyJWT } = require('./Token.js');

const recordRouter = express.Router();

// Get all records by pet_id
recordRouter.route('/record/pet/:pet_id').get(verifyJWT, (req, res) => {
    const pet_id = req.params.pet_id;

    record.findAll({
        where: {
            pet_id: pet_id
        }
    }).then(records => {
        return res.json(records);
    }).catch(error => {
        res.status(500).send(error.message);
    });
});

// Get all records by vet_id
recordRouter.route('/record/vet/:vet_id').get(verifyJWT, (req, res) => {
    const vet_id = req.params.vet_id;

    record.findAll({
        where: {
            vet_id: vet_id
        }
    }).then(records => {
        return res.json(records);
    }).catch(error => {
        res.status(500).send(error.message);
    });
});

// Add a record that has report_id, report, consultation_id, vet_id, pet_id
recordRouter.route('/record/add').post(verifyJWT, (req, res) => {
    const report = req.body.report;
    const consultation_id = req.body.consultation_id;
    const vet_id = req.body.vet_id;
    const pet_id = req.body.pet_id;

    record.create({
        report: report,
        consultation_id: consultation_id,
        vet_id: vet_id,
        pet_id: pet_id
    }).then(record => {
        return res.json(record);
    }).catch(error => {
        res.status(500).send(error.message);
    });
});

module.exports = recordRouter;
