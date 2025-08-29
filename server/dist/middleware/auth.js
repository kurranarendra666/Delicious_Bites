"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const auth = (roles) => (req, res, next) => {
    try {
        const hdr = req.headers.authorization;
        if (!hdr?.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const token = hdr.split(' ')[1];
        const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = payload;
        if (roles && roles.length && payload.role && !roles.includes(payload.role)) {
            return res.status(403).json({ message: 'Forbidden' });
        }
        next();
    }
    catch (e) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};
exports.auth = auth;
