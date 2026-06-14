import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { execFile } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3003;
const MODEL_PATH = process.env.WHISPER_MODEL_PATH || './models/ggml-tiny.en.bin';

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for audio uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({ 
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /mp3|wav|ogg|webm|flac|m4a/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext || mime) return cb(null, true);
    cb(new Error('Invalid audio format'));
  }
});

// Ensure uploads directory exists
import fs from 'fs';
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// Routes
app.post('/api/v1/stt', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No audio file uploaded' });

    const audioPath = req.file.path;
    
    // Execute whisper.cpp
    execFile('./whisper-bin/main', ['-m', MODEL_PATH, '-f', audioPath], (error, stdout) => {
      // Clean up file
      fs.unlinkSync(audioPath);
      
      if (error) return res.status(500).json({ error: 'Transcription failed', details: error.message });
      
      res.json({ text: stdout.trim(), language: 'en', duration: req.file.size / 16000 });
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'liafon-voice', version: '1.0.0' });
});

app.listen(PORT, () => {
  console.log(`🎙️  Liafon Voice running on port ${PORT}`);
});
