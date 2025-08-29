import { Request, Response } from 'express'
import { MenuItem } from './menuItem.model'

// GET /api/menu/home → first 20 items
export const listHomeMenu = async (_req: Request, res: Response) => {
  try {
    const items = await MenuItem.find({ isAvailable: true }).populate('category').limit(20)
    res.json(items)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error', error: err })
  }
}

// GET /api/menu?page=1&limit=12 → paginated menu
export const listMenu = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 12
    const skip = (page - 1) * limit

    const totalItems = await MenuItem.countDocuments({ isAvailable: true })
    const totalPages = Math.ceil(totalItems / limit)

    const items = await MenuItem.find({ isAvailable: true })
      .populate('category')
      .skip(skip)
      .limit(limit)

    res.json({ items, totalPages })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// GET /api/menu/:id → single item
export const getMenuItem = async (req: Request, res: Response) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate('category')
    if (!item) return res.status(404).json({ message: 'Item not found' })
    res.json(item)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

// POST /api/menu → create item (admin)
export const createItem = async (req: Request, res: Response) => {
  try {
    if (req.body.imageUrl && !req.body.imageUrl.startsWith('/images')) {
  req.body.imageUrl = `/images/${req.body.imageUrl.replace(/^\/?public\/images\//, '')}`
}

    const item = await MenuItem.create(req.body)
    res.status(201).json(item)
  } catch (err) {
    console.error(err)
    res.status(400).json({ message: 'Failed to create item', error: err })
  }
}
