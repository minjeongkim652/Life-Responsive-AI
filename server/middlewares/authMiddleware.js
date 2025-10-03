// server/middlewares/authMiddleware.js

const User = require('../models/User');

const protect = async (req, res, next) => {
    if (req.session.userId) {
        try {
            // You can optionally attach the full user object to the request
            req.user = await User.findById(req.session.userId).select('-password');
            if (req.user) {
                next();
            } else {
                res.status(401).json({ message: 'Not authorized, user not found' });
            }
        } catch (error) {
            res.status(500).json({ message: 'Server error during authentication' });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no session' });
    }
};

module.exports = { protect };
