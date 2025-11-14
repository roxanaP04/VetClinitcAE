const express = require('express');
const vet = require('../entities/Vet.js');
const { verifyJWT } = require('./Token.js');
const vetRouter = express.Router();

//get all vets from database
vetRouter.route('/vet').get(verifyJWT, (req, res) => {
    vet.findAll().then(vets => {
        return res.json(vets);
    }).catch(error => {
        console.error('Error fetching vets:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});

//get vet by vet_id
vetRouter.route('/vet/:vet_id').get(verifyJWT, (req, res) => {
    vet.findByPk(req.params.vet_id).then(vet => {
        return res.json(vet);
    }).catch(error => {
        console.error('Error fetching vet:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});

//get vet by user_id
vetRouter.route('/vet/user/:user_id').get(verifyJWT, (req, res) => {
    vet.findOne({
        where: {
            user_id: req.params.user_id
        }
    }).then(vet => {
        return res.json(vet);
    }).catch(error => {
        console.error('Error fetching vet:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});

//add vet to database
vetRouter.route('/vet/add').post(verifyJWT, (req, res) => {
    const user_id = req.body.user_id;

    vet.create({
        user_id: user_id
    }).then(vet => {
        return res.json(vet);
    })
});

module.exports = vetRouter;