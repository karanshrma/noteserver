const express = require("express");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const authRouter = express.Router();

authRouter.post('/api/signup', async (req, res) => {
    console.log('SignUp Request Received', req.body);
    try {

        const {name, email, password} = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({error: "All fields are required"});
        }

        const existingUser = await User.findOne({email: email});
        if (existingUser) {
            console.log('User already exist');
            return res.status(400).json({msg: "User with same email already exist"});
        }
        const hashPassword = await bcryptjs.hash(password, 8);
        let user = new User({name, email, password: hashPassword});
        user = await user.save();
        console.log(' User created successfully:');
        res.status(200).json(user);

    } catch (error) {
        console.log('SignUp Error', error.message);
        res.status(500).json({ error: error.message });
    }
})

authRouter.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email: email });
        if (!user) {
            return res.status(400).json({ msg: "User with this email does not exist" });
        }

        const isMatch = await bcryptjs.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: "Incorrect password" });
        }

        const token = jwt.sign({ id: user._id }, "passwordKey");
        res.json({ token, ...user._doc });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: err.message });
    }
});

authRouter.post('/api/tokenIsValid', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        console.log('🎫 Token from header:', token ? 'Present' : 'Missing');

        if (!token) return res.json(false);

        const isVerified = await jwt.verify(token, 'passwordKey');
        if (!isVerified) return res.json(false);

        const user = await User.findById(isVerified.id);
        if (!user) {
            console.log('❌ User not found');
            return res.json(false);
        }
        console.log('✅ Token validation successful');
        res.json(true);
    } catch (e) {
        console.error('Token validation error:', e);
        res.json(false);
    }
})


authRouter.get('/api/user', async (req, res) => {
    try {
        const token = req.header('x-auth-token');
        if (!token) {
            return res.status(401).json({ msg: "No token provided" });
        }

        const verified = jwt.verify(token, 'passwordKey');
        const user = await User.findById(verified.id).select('-password'); // Exclude password

        if (!user) {
            return res.status(404).json({ msg: "User not found" });
        }

        res.json(user);
    } catch (e) {
        console.error('Get user error:', e);
        res.status(401).json({ msg: "Invalid token" });
    }
});

module.exports = authRouter;