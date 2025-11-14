const express= require('express');
const consultation= require('../entities/Consultation');
const sequelize= require('sequelize');
const { verifyJWT } = require('./Token');

const consultationRouter= express.Router();


//get all consultations 
consultationRouter.route('/').get(verifyJWT, (req, res) => {
    consultation.findAll()
    .then(consultations => {
        res.json(consultations);
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

//get consultation by consultation_id
consultationRouter.route('/consultation/consultation/:id').get(verifyJWT, (req, res) => {
    consultation.findByPk(req.params.id)
    .then(consultation => {
        res.json(consultation);
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});


//get all consultations by vet_id
consultationRouter.route('/consultation/vet/:vet_id').get( verifyJWT, (req, res) => {
    consultation.findAll({
        where: {
            vet_id: req.params.vet_id
        }
    })
    .then(consultations => {
        res.json(consultations);
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

//get consultation by pet_id
consultationRouter.route('/consultation/pet/:pet_id').get(verifyJWT, (req, res) => {
    consultation.findAll({
        where: {
            pet_id: req.params.pet_id
        }
    })
    .then(consultations => {
        res.json(consultations);
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

//create a consultation
consultationRouter.route('/consultation/add').post(verifyJWT, (req, res) => {
    consultation.create({
        date: req.body.date,
        hour: req.body.hour,
        vet_id: req.body.vet_id,
        pet_id: req.body.pet_id,
        service_id: req.body.service_id,
        isconfirmed: false,
        hasreport: false
    })
    .then(consultation => {
        res.json(consultation);
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

//delete a consultation
consultationRouter.route('/consultation/delete/:id').delete(verifyJWT, (req, res) => {
    consultation.destroy({
        where: {
            consultation_id: req.params.id
        }
    })
    .then(() => {
        res.json({ success: true });
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

//update a consultation only the date and hour
consultationRouter.route('/consultation/update/:id').put(verifyJWT, (req, res) => {
    consultation.update({
        date: req.body.date,
        hour: req.body.hour
    }, {
        where: {
            consultation_id: req.params.id
        }
    })
    .then(() => {
        res.json({ success: true });
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

//confirm a consultation
consultationRouter.route('/consultation/confirm/:id').put(verifyJWT, (req, res) => {
    consultation.update({
        isconfirmed: true
    }, {
        where: {
            consultation_id: req.params.id
        }
    })
    .then(() => {
        res.json({ success: true });
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

//add report to a consultation
consultationRouter.route('/consultation/report/:id').put(verifyJWT, (req, res) => {
    consultation.update({
        hasreport: true
    }, {
        where: {
            consultation_id: req.params.id
        }
    })
    .then(() => {
        res.json({ success: true });
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

//get consultation by id
consultationRouter.route('/consultation/:id').get(verifyJWT, (req, res) => {
    consultation.findByPk(req.params.id)
    .then(consultation => {
        res.json(consultation);
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});



//count consultations for this month by vet_id STATISTICS
consultationRouter.route('/statistics/consultations-per-vet-this-month').get(verifyJWT, (req, res) => {
    const today= new Date();
    const firstDay= new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay= new Date(today.getFullYear(), today.getMonth() + 1, 0);
    consultation.findAll({
        attributes: ['vet_id', [sequelize.fn('COUNT', sequelize.col('vet_id')), 'num_consultations']],
        where: {
            date: {
                [sequelize.Op.between]: [firstDay, lastDay]
            }
        },
        group: ['vet_id']
    })
    .then(consultations => {
        res.json(consultations);
    })
    .catch(err => {
        res.status(500).send('Error: ' + err);
    });
});



module.exports= consultationRouter;