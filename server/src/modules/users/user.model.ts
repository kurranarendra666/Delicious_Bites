import { Schema, model, Document } from 'mongoose'

export type Role = 'customer' | 'admin'

export interface IUser extends Document {
  name: string
  email: string
  password: string   // stored as hash
  role: Role
  profilePic?: string // optional profile picture (URL or path)
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true, lowercase: true },
    password: { type: String, required: true, select: false }, // hidden by default
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    profilePic: { type: String, default: '' }, // will store image URL/path
  },
  { timestamps: true }
)

export const User = model<IUser>('User', UserSchema)
