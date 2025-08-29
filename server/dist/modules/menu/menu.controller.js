"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeItem = exports.updateItem = exports.createItem = exports.listMenu = void 0;
const menuItem_model_1 = require("./menuItem.model");
// GET /api/menu
const listMenu = async (_req, res) => {
    try {
        const items = await menuItem_model_1.MenuItem.find({ isAvailable: true }).populate('category');
        res.json(items);
    }
    catch {
        res.status(500).json({ message: 'Server error' });
    }
};
exports.listMenu = listMenu;
// POST /api/menu  (admin)
const createItem = async (req, res) => {
    try {
        const item = await menuItem_model_1.MenuItem.create(req.body);
        res.status(201).json(item);
    }
    catch {
        res.status(400).json({ message: 'Failed to create item' });
    }
};
exports.createItem = createItem;
// PUT /api/menu/:id  (admin)
const updateItem = async (req, res) => {
    try {
        const item = await menuItem_model_1.MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!item)
            return res.status(404).json({ message: 'Item not found' });
        res.json(item);
    }
    catch {
        res.status(400).json({ message: 'Failed to update item' });
    }
};
exports.updateItem = updateItem;
// DELETE /api/menu/:id  (admin)
const removeItem = async (req, res) => {
    try {
        const item = await menuItem_model_1.MenuItem.findByIdAndDelete(req.params.id);
        if (!item)
            return res.status(404).json({ message: 'Item not found' });
        res.json({ message: 'Item deleted' });
    }
    catch {
        res.status(400).json({ message: 'Failed to delete item' });
    }
};
exports.removeItem = removeItem;
