import { Request, Response, NextFunction } from 'express'

export function internalAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const secret = req.headers['x-internal-secret']

  if (!secret || secret !== process.env.INTERNAL_API_SECRET) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Invalid internal API secret'
    })
  }

  next()
}