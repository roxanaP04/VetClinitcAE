const jwt = require('jsonwebtoken');

const JWT_SECRET = 'secret';

const verifyJWT = (req, res, next) => {
    const token = req.headers['x-access-token'];
    if (!token) {
        return res.json({ auth: false, message: 'We need a token, please give us one next time!' });
    }
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.json({ auth: false, message: 'You failed to authenticate' });
        }
        req.userId = decoded.id;
        next();
    });
};

module.exports = { verifyJWT, JWT_SECRET };
