import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface JwtUser {
  id: string
  role?: 'admin' | 'customer'
}

export const auth =
  (roles?: Array<'admin' | 'customer'>) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const hdr = req.headers.authorization
      if (!hdr?.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' })
      }
      const token = hdr.split(' ')[1]
      const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret') as JwtUser
      // attach to request
      ;(req as any).user = payload

      if (roles && roles.length && payload.role && !roles.includes(payload.role)) {
        return res.status(403).json({ message: 'Forbidden' })
      }
      next()
    } catch (e) {
      return res.status(401).json({ message: 'Invalid token' })
    }
  }
