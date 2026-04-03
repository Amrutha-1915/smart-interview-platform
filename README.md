# 🎯 Smart Interview Platform

An AI-powered technical interview platform that conducts, evaluates, 
and provides feedback on technical interviews in real-time.

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + TypeScript + Tailwind |
| Backend | Express + PostgreSQL + Prisma ORM |
| AI Service | OpenAI GPT-4 + Whisper |
| Auth | JWT + OAuth2 (Google / LinkedIn) |
| Deploy | Vercel + Railway + Supabase |

## 📁 Project Structure

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- pnpm 8+
- PostgreSQL 16+

### Installation
```bash
# Clone the repo
git clone https://github.com/yourusername/smart-interview-platform.git
cd smart-interview-platform

# Install all dependencies
pnpm install

# Set up environment variables
cp server/.env.example server/.env
cp ai-service/.env.example ai-service/.env
# Fill in your values in each .env file

# Run database migrations
cd server && npx prisma migrate dev

# Start all services
pnpm dev:client    # http://localhost:5173
pnpm dev:server    # http://localhost:4000
pnpm dev:ai        # http://localhost:5000
```

## 🔑 Environment Variables

See `.env.example` files in each service folder.

