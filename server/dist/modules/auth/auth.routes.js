"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_model_1 = require("../users/user.model");
const router = (0, express_1.Router)();
// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields required' });
        }
        const existing = await user_model_1.User.findOne({ email });
        if (existing)
            return res.status(400).json({ message: 'User already exists' });
        const hashed = await bcryptjs_1.default.hash(password, 10);
        const user = await user_model_1.User.create({ name, email, password: hashed });
        const token = jsonwebtoken_1.default.sign({ id: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        return res.status(201).json({
            message: 'User registered successfully',
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
});
// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await user_model_1.User.findOne({ email }).select('+password');
        if (!user)
            return res.status(400).json({ message: 'Invalid email or password' });
        const ok = await bcryptjs_1.default.compare(password, user.password);
        if (!ok)
            return res.status(400).json({ message: 'Invalid email or password' });
        const token = jsonwebtoken_1.default.sign({ id: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        return res.json({
            message: 'Login successful',
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
});
// (optional) GET /api/auth/me
router.get('/me', async (req, res) => {
    try {
        // simple Bearer check (avoid middleware to keep it self-contained here)
        const hdr = req.headers.authorization;
        if (!hdr?.startsWith('Bearer '))
            return res.status(401).json({ message: 'Unauthorized' });
        const token = hdr.split(' ')[1];
        const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'secret');
        const user = await user_model_1.User.findById(payload.id).select('-password');
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        res.json(user);
    }
    catch (e) {
        res.status(401).json({ message: 'Invalid token' });
    }
});
exports.default = router;
