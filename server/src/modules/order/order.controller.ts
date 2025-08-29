import { Request, Response } from 'express'
import { Order } from './order'

export const createOrder = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id
    const { items, total, paymentMethod } = req.body

    const order = await Order.create({
      userId,
      items,
      total,
      paymentMethod,
      status: paymentMethod === 'COD' ? 'Paid' : 'Pending',
    })

    res.status(201).json(order)
  } catch (err: any) {
    res.status(500).json({ message: err.message })
  }
}

export const getOrders = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id
    const orders = await Order.find({ userId })
    res.json(orders)
  } catch (err: any) {
    res.status(500).json({ message: err.message })
  }
}
