import multer from 'multer'
import path from 'path'
import fs from 'fs'

// Make sure uploads folder exists
const uploadsDir = 'uploads'
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir)
}

// Configure where and how to save files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    // unique filename: timestamp + original name
    const uniqueName = `${Date.now()}-${file.originalname}`
    cb(null, uniqueName)
  }
})

// Validate file type
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = [
    'audio/webm',
    'audio/mp4',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'video/webm',  // browser recordings are often video/webm
  ]

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)   // accept file
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Only audio files allowed.`))
  }
}

export const uploadAudio = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024,  // 25MB max
  }
})