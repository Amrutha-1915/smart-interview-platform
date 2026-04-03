import { PrismaClient, Role, Difficulty, InterviewStatus, QuestionType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Clean existing data first
  await prisma.codeSubmission.deleteMany()
  await prisma.question.deleteMany()
  await prisma.interview.deleteMany()
  await prisma.user.deleteMany()

  // Create test users
  const hashedPassword = await bcrypt.hash('password123', 10)

  const alice = await prisma.user.create({
    data: {
      email: 'alice@test.com',
      name: 'Alice Johnson',
      password: hashedPassword,
      role: Role.CANDIDATE,
      isVerified: true,
    }
  })

  const bob = await prisma.user.create({
    data: {
      email: 'bob@test.com',
      name: 'Bob Smith',
      password: hashedPassword,
      role: Role.CANDIDATE,
      isVerified: true,
    }
  })

  // Create a sample interview for Alice
  const interview = await prisma.interview.create({
    data: {
      title: 'React Frontend Interview',
      topic: 'React',
      difficulty: Difficulty.MEDIUM,
      status: InterviewStatus.COMPLETED,
      score: 85.5,
      feedback: 'Great understanding of hooks and state management.',
      duration: 45,
      userId: alice.id,
      questions: {
        create: [
          {
            content: 'Explain the difference between useState and useReducer',
            type: QuestionType.VERBAL,
            order: 1,
            score: 90,
          },
          {
            content: 'Implement a debounce function in JavaScript',
            type: QuestionType.CODING,
            order: 2,
            score: 80,
          }
        ]
      }
    }
  })

  console.log('✅ Seeded:')
  console.log(`   👤 Users: Alice (${alice.id}), Bob (${bob.id})`)
  console.log(`   📋 Interview: ${interview.title} (${interview.id})`)
  console.log('🎉 Done!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })