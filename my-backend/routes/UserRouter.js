const user = require('../entities/User');
const express = require('express');
const jwt = require('jsonwebtoken');
const { verifyJWT, JWT_SECRET } = require('./Token');
const bcrypt = require('bcrypt');
const saltRounds = 10;

const userRouter = express.Router();

// Sign up as user
userRouter.route('/user/signup').post(async (req, res) => {
    const username = req.body.username;
    const name = req.body.name;
    const phone = req.body.phone;
    const address = req.body.address;
    const email = req.body.email;
    const password = req.body.password;
    const isvet = req.body.isvet;

    bcrypt.hash(password, saltRounds, function(err, hashedPassword) {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'An error occurred while hashing the password.' });
        }

        user.create({
            username,
            name,
            phone,
            address,
            email,
            password: hashedPassword,
            isvet,
            isadmin: false,
            hasaccess: false
        }).then(user => {
            return res.json(user);
        }).catch(err => {
            console.error(err);
            res.status(500).json({ error: 'An error occurred while creating the user.' });
        });
    });
});

// Log in as user
userRouter.route('/user/login').post((req, res) => {
    const { username, password } = req.body;

    user.findOne({
        where: { username }
    }).then(async user => {
        if (user) {
            const isHashed = await bcrypt.compare(password, user.password);
            if (isHashed) {
                const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
                return res.status(200).json({ token, user });
            } else {
                if (user.password === password) {

                    bcrypt.hash(password, saltRounds, function(err, hashedPassword) {
                        if (err) {
                            console.error(err);
                            return res.status(500).json({ error: 'An error occurred while hashing the password.' });
                        }
                        user.update({ password: hashedPassword }).then(() => {
                            const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
                            return res.status(200).json({ token, user });
                        }).catch(err => {
                            console.error(err);
                            res.status(500).json({ error: 'An error occurred while updating the password.' });
                        });
                    });
                } else {
                    return res.status(400).json({ error: 'Invalid user or password' });
                }
            }
        } else {
            return res.status(400).json({ error: 'Invalid user or password' });
        }
    }).catch(err => {
        console.error('Error during login:', err);
        res.status(500).json({ error: 'Internal server error' });
    });
});

// Get user by id
userRouter.route('/user/:id').get(verifyJWT, (req, res) => {
    user.findByPk(req.params.id).then(user => {
        return res.json(user);
    });
});

// Get all users
userRouter.route('/user').get(verifyJWT, (req, res) => {
    user.findAll().then(users => {
        return res.json(users);
    }).catch(error => {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Internal server error' });
    });
});

// Get access requests
userRouter.route('/user/access/:id').put(verifyJWT, (req, res) => {
    user.update({
        hasaccess: true
    }, {
        where: { user_id: req.params.id }
    }).then(() => {
        res.json({ success: true });
    }).catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

// Delete user by id
userRouter.route('/user/delete/:id').delete(verifyJWT, (req, res) => {
    user.destroy({
        where: { user_id: req.params.id }
    }).then(() => {
        res.json({ success: true });
    }).catch(err => {
        res.status(500).send('Error: ' + err);
    });
});

module.exports = userRouter;
