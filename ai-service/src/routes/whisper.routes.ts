import { Router } from 'express'
import { uploadAudio } from '../middleware/upload'
import { transcribeAudioFile } from '../controllers/whisper.controller'

const router = Router()

// single('audio') means expect one file with field name 'audio'
router.post('/', uploadAudio.single('audio'), transcribeAudioFile)

export default router