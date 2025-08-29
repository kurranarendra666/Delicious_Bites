import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../users/user.model'
import upload from '../../middleware/upload'
import { Console } from 'console'

const router = Router()

// Regex for email and strong password validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password)
      return res.status(400).json({ message: 'All fields are required' })

    if (!emailRegex.test(email))
      return res.status(400).json({ message: 'Invalid email format' })

    if (!passwordRegex.test(password))
      return res.status(400).json({
        message:
          'Password must be at least 6 characters and include uppercase, lowercase, number, special char'
      })

    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'User already exists' })

    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hashed })

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1d' }
    )

    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePic: user.profilePic || null
      }
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/login
router.get('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' })

    if (!emailRegex.test(email))
      return res.status(400).json({ message: 'Invalid email format' })

    const user = await User.findOne({ email }).select('+password')
    if (!user) return res.status(400).json({ message: 'Invalid email or password' })

    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(400).json({ message: 'Invalid email or password' })

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1d' }
    )
    {console.log('user logged in',token)}
    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePic: user.profilePic || null
      }
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/auth/me
router.get('/me', async (req: Request, res: Response) => {
  try {
    const hdr = req.headers.authorization
    if (!hdr?.startsWith('Bearer '))
      return res.status(401).json({ message: 'Unauthorized' })
    const token = hdr.split(' ')[1]
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || 'secret'
    ) as { id: string }

    const user = await User.findById(payload.id).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })

    res.json(user)
  } catch (e) {
    res.status(401).json({ message: 'Invalid token' })
  }
})

// POST /api/auth/upload-profile
router.post(
  '/upload-profile',
  upload.single('profilePic'),
  async (req: Request, res: Response) => {
    try {
      const hdr = req.headers.authorization
      if (!hdr?.startsWith('Bearer '))
        return res.status(401).json({ message: 'Unauthorized' })
      const token = hdr.split(' ')[1]
      const payload = jwt.verify(
        token,
        process.env.JWT_SECRET || 'secret'
      ) as { id: string }

      if (!req.file)
        return res.status(400).json({ message: 'No file uploaded' })

      const imagePath = `/images/profiles/${req.file.filename}`
      const user = await User.findByIdAndUpdate(
        payload.id,
        { profilePic: imagePath },
        { new: true }
      ).select('-password')

      if (!user) return res.status(404).json({ message: 'User not found' })

      res.json({ message: 'Profile picture updated', user })
    } catch (err: any) {
      console.error(err)
      res.status(500).json({ message: err.message || 'Server error' })
    }
  }
)

export default router
