const express = require('express');
const service = require('../entities/Services.js');
const { verifyJWT } = require('./Token.js');
const serviceRouter = express.Router();

//get all services
serviceRouter.route('/service').get(verifyJWT, (req, res) => {
    service.findAll().then(services => {
        return res.json(services);
    }).catch(error => {
        console.error('Error fetching services:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});

//get service by id
serviceRouter.route('/service/:id').get(verifyJWT, (req, res) => {
    service.findByPk(req.params.id).then(service => {
        return res.json(service);
    }).catch(error => {
        console.error('Error fetching service:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});

module.exports = serviceRouter;