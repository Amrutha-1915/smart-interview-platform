import { Request, Response } from 'express'
import prisma from '../utils/prisma'
import { sendSuccess, sendError } from '../utils/response'

// GET /api/users — fetch all users
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        // password: false  ← NEVER return password!
      },
      orderBy: { createdAt: 'desc' }
    })

    sendSuccess(res, users, `Found ${users.length} users`)
  } catch (error) {
    sendError(res, 'Failed to fetch users')
  }
}

// GET /api/users/:id — fetch one user with their interviews
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params as{id:string}

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        interviews: {
          select: {
            id: true,
            title: true,
            topic: true,
            score: true,
            status: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!user) {
      return sendError(res, 'User not found', 404)
    }

    sendSuccess(res, user)
  } catch (error) {
    sendError(res, 'Failed to fetch user')
  }
}