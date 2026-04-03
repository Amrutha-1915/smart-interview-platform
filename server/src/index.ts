import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import prisma from './utils/prisma'
import userRoutes from './routes/user.routes'
dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

app.use(helmet())
app.use(morgan('dev'))
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())
app.use('/api/users', userRoutes)

// Health check — also tests DB
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`  // simplest possible DB query
    res.json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
    })
  }
})

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`)
})

// Disconnect Prisma when server shuts down
process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})