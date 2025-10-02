const { getDB } = require('../db/database');
const bcrypt = require('bcrypt');

const getAuthStatus = (req, res) => {
    if (req.session.userId) {
        res.json({ loggedIn: true, username: req.session.username });
    } else {
        res.json({ loggedIn: false });
    }
};

const signup = async (req, res) => {
    const { username, password, re_password, userbirth, userid, useraddress } = req.body;

    if (!username || !password || !re_password || !userbirth || !userid || !useraddress) {
        return res.status(400).json({ message: 'All fields are required.' });
    }
    if (password !== re_password) {
        return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const useridRegex = /^[a-zA-Z0-9]{4,12}$/;
    if (!useridRegex.test(userid)) {
        return res.status(400).json({ message: 'User ID must be 4-12 alphanumeric characters.' });
    }

    try {
        const db = getDB();
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.collection('users').insertOne({
            username,
            password: hashedPassword,
            userbirth,
            userid,
            useraddress
        });
        res.status(201).json({ message: 'Signup successful. Please log in.' });
    } catch (e) {
        if (e.code === 11000) {
            return res.status(409).json({ message: `User with userid ${userid} already exists.` });
        }
        console.error("Signup Error:", e);
        res.status(500).json({ message: 'An internal error occurred during registration.' });
    }
};

const checkUserid = async (req, res) => {
    const { userid } = req.body;
    if (!userid) {
        return res.status(400).json({ error: "User ID is required" });
    }
    const db = getDB();
    const user = await db.collection('users').findOne({ userid });
    res.json({ available: user === null });
};

const login = async (req, res) => {
    const { userid, password } = req.body;
    if (!userid || !password) {
        return res.status(400).json({ message: 'Userid and password are required.' });
    }
    const db = getDB();
    const user = await db.collection('users').findOne({ userid });
    if (!user || !await bcrypt.compare(password, user.password)) {
        return res.status(401).json({ message: 'Invalid credentials.' });
    }

    req.session.userId = user._id.toString();
    req.session.username = user.username;
    res.json({ message: 'Login successful.' });
};

const logout = (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ message: 'Could not log out.' });
        }
        res.clearCookie('connect.sid');
        res.json({ message: 'Logout successful.' });
    });
};

module.exports = {
    getAuthStatus,
    signup,
    checkUserid,
    login,
    logout
};
