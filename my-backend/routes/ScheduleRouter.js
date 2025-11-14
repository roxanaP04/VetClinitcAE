const express = require('express');
const schedule = require('../entities/Schedule.js');
const { verifyJWT } = require('./Token.js');

const scheduleRouter = express.Router();

//get all schedules
scheduleRouter.route('/schedule').get(verifyJWT, (req, res) => {
    schedule.findAll().then(schedules => {
        return res.json(schedules);
    }).catch(error => {
        console.error('Error fetching schedules:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});

//get schedule by id
scheduleRouter.route('/schedule/:id').get(verifyJWT, (req, res) => {
    schedule.findByPk(req.params.id).then(schedule => {
        return res.json(schedule);
    }).catch(error => {
        console.error('Error fetching schedule:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});

//get schedule by consultation id
scheduleRouter.route('/schedule/consultation/:consultation_id').get(verifyJWT, (req, res) => {
    schedule.findOne({
        where: {
            consultation_id: req.params.consultation_id
        }
    }).then(schedule => {
        return res.json(schedule);
    }).catch(error => {
        console.error('Error fetching schedule:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});

//create schedule
scheduleRouter.route('/schedule/add').post(verifyJWT, (req, res) => {
    const day = req.body.day;
    const starting_hours = req.body.starting_hours;
    const is_busy = req.body.is_busy;
    const vet_id = req.body.vet_id;
    const consultation_id = req.body.consultation_id;

    schedule.create({
        day: day,
        starting_hours: starting_hours,
        is_busy: is_busy,
        vet_id: vet_id,
        consultation_id: consultation_id
    }).then(schedule => {
        return res.json(schedule);
    });
});

//delete schedule by consultation id
scheduleRouter.route('/schedule/delete/:consultation_id').delete(verifyJWT, async (req, res) => {
    const consultationId = req.params.consultation_id;

    try {
        await schedule.destroy({
            where: { consultation_id: consultationId }
        });

        res.json({ success: true, message: "Schedule has been deleted successfully." });
    } catch (error) {
        console.error('Failed to delete schedule:', error);
        res.status(500).send(`Error deleting schedule: ${error.message}`);
    }
});

//update schedule by consultation id(the day and starting_hours)
scheduleRouter.route('/schedule/update/:consultation_id').put(verifyJWT, async (req, res) => {
    schedule.update({
        day: req.body.day,
        starting_hours: req.body.starting_hours
    }, {
        where: { consultation_id: req.params.consultation_id }
    }).then(() => {
        res.json({ success: true, message: "Schedule has been updated successfully." });
    }).catch(error => {
        console.error('Failed to update schedule:', error);
        res.status(500).send(`Error updating schedule: ${error.message}`);
    });
});

//get the schedules of a vet by vet id
scheduleRouter.route('/schedule/vet/:vet_id').get(verifyJWT, (req, res) => {
    schedule.findAll({
        where: {
            vet_id: req.params.vet_id
        }
    }).then(schedules => {
        return res.json(schedules);
    }).catch(error => {
        console.error('Error fetching schedules:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});


module.exports = scheduleRouter;
