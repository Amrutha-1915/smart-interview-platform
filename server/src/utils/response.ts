import { Response } from 'express'

// Success response — use this everywhere for consistency
export const sendSuccess = (
  res: Response,
  data: any,
  message = 'Success',
  statusCode = 200
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  })
}

// Error response — use this everywhere for consistency
export const sendError = (
  res: Response,
  message = 'Something went wrong',
  statusCode = 500
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
  })
}