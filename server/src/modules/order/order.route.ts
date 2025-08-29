import { Router } from 'express'
import { auth } from '../../middleware/auth'
import { createOrder, getOrders } from './order.controller'

const router = Router()

router.post('/', auth(['customer']), createOrder)
router.get('/', auth(['customer', 'admin']), getOrders)

export default router
