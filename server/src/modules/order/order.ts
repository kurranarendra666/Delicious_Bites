import { Schema, model, Document } from 'mongoose'

export interface IOrder extends Document {
  userId: string
  items: { _id: string; name: string; price: number; quantity: number }[]
  total: number
  paymentMethod: 'COD' | 'Credit Card' | 'Debit Card' | 'UPI'
  status: 'Pending' | 'Paid' | 'Failed'
  createdAt: Date
}

const OrderSchema = new Schema<IOrder>(
  {
    userId: { type: String, required: true },
    items: [{ _id: String, name: String, price: Number, quantity: Number }],
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['COD', 'Credit Card', 'Debit Card', 'UPI'], required: true },
    status: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
  },
  { timestamps: true }
)

export const Order = model<IOrder>('Order', OrderSchema)
