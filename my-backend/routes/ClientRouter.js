const express = require('express');
const client = require('../entities/Client.js'); 
const { verifyJWT } = require('./Token.js');

const clientRouter = express.Router();

//add client
clientRouter.route('/client/add').post(verifyJWT, (req, res) => {
    const user_id = req.body.user_id;

    client.create({
        user_id: user_id,
    }).then(client => {
        return res.json(client);
    });
});

//get all clients
clientRouter.route('/client').get(verifyJWT, (req, res) => {
    client.findAll().then(clients => {
        return res.json(clients);
    });
});

// get clinet by id
clientRouter.route('/client/client/:id').get(verifyJWT, (req, res) => {
    const id = req.params.id;

    client.findByPk(id).then(client => {
        return res.json(client);
    });
});

//get client by user_id
clientRouter.route('/client/user/:user_id').get(verifyJWT, (req, res) => {
    const user_id = req.params.user_id;

    client.findOne({
        where: {
            user_id: user_id
        }
    }).then(client => {
        return res.json(client);
    });
});


module.exports = clientRouter;