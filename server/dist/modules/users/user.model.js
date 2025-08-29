"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = require("mongoose");
const UserSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true, lowercase: true },
    password: { type: String, required: true, select: false }, // hidden by default
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
}, { timestamps: true });
exports.User = (0, mongoose_1.model)('User', UserSchema);
