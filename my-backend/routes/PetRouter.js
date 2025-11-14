const pet= require('../entities/Pet.js');
const consultation = require('../entities/Consultation.js');
const schedule = require('../entities/Schedule.js');
const express = require('express');
const { verifyJWT } = require('./Token.js');

const petRouter = express.Router();

//get all pets
petRouter.route('/pet').get(verifyJWT, (req, res) => {
    pet.findAll().then(pet => {
        return res.json(pet);
    });
});

//add pet
petRouter.route('/pet/add').post(verifyJWT, (req, res) => { 
    const name = req.body.name;
    const age = req.body.age;
    const species = req.body.species;
    const breed = req.body.breed;
    const sex = req.body.sex;
    const client_id = req.body.client_id;

    pet.create({
        name: name,
        age: age,
        species: species,
        breed: breed,
        sex: sex,
        client_id: client_id
    }).then(pet => {
        return res.json(pet);
    });
});

//delete pet
petRouter.route('/pet/delete/:petId').delete(verifyJWT, async (req, res) => {
    const petId = req.params.petId;

    try {
        const consultations = await consultation.findAll({
            where: {
                pet_id: petId
            }
        });

        for (let consult of consultations) {
            await schedule.destroy({
                where: {
                    consultation_id: consult.consultation_id
                }
            });
        }

        await consultation.destroy({
            where: {
                pet_id: petId
            }
        });


        await pet.destroy({
            where: {
                pet_id: petId
            }
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting pet:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

//get all pets by client_id
petRouter.route('/pet/:client_id').get(verifyJWT, (req, res) => {
    pet.findAll({
        where: {
            client_id: req.params.client_id
        }
    }).then(pet => {
        return res.json(pet);
    });
});


//edit a pet
petRouter.route('/pet/edit/:pet_id').put(verifyJWT, (req, res) => {
    pet.update({
        name: req.body.name,
        age: req.body.age,
        species: req.body.species,
        breed: req.body.breed,
        sex: req.body.sex
    }, {
        where: {
            pet_id: req.params.pet_id
        }
    }).then(() => {
        return res.json({ success: true });
    });
});

//get pet by id
petRouter.route('/pet/pet/:pet_id').get(verifyJWT, (req, res) => {
    pet.findByPk(req.params.pet_id).then(pet => {
        return res.json(pet);
    });
});

module.exports = petRouter;