import prisma from './prisma'
import 'dotenv/config'

async function testConnection() {
  try {
    // Try to count users — if this works, DB is connected
    //@ts-ignore
    console.log("ENV VALUE:",process.env.DATABASE_URL)
    const userCount = await prisma.user.count()
    console.log('✅ Database connected!')
    console.log(`👥 Total users in DB: ${userCount}`)
  } catch (error) {
    console.error('❌ Database connection failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testConnection()