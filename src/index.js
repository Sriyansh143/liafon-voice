import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /wav|mp3|ogg|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      return cb(null, true);
    }
    cb(new Error('Only audio files are allowed'));
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'liafon-voice',
    timestamp: new Date().toISOString()
  });
});

// Speech-to-Text endpoint
app.post('/stt', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }

    const audioPath = req.file.path;
    const modelPath = process.env.WHISPER_MODEL_PATH || './models/ggml-base.en.bin';
    
    // Check if whisper.cpp is available
    const whisperCmd = process.env.WHISPER_PATH || './whisper.cpp/main';
    
    if (!fs.existsSync(whisperCmd)) {
      return res.status(503).json({ 
        error: 'Whisper.cpp not found. Please install whisper.cpp and set WHISPER_PATH environment variable.' 
      });
    }

    if (!fs.existsSync(modelPath)) {
      return res.status(503).json({ 
        error: `Whisper model not found at ${modelPath}. Please download a GGUF model.` 
      });
    }

    // Run whisper.cpp for transcription
    const command = `${whisperCmd} -m ${modelPath} -f ${audioPath} -otxt`;
    
    exec(command, (error, stdout, stderr) => {
      // Clean up uploaded file
      fs.unlink(audioPath, (err) => {
        if (err) console.error('Error cleaning up file:', err);
      });

      if (error) {
        console.error('Whisper execution error:', error);
        return res.status(500).json({ error: 'Transcription failed', details: stderr });
      }

      // Read the output text file
      const txtFile = audioPath + '.txt';
      let transcription = '';
      
      if (fs.existsSync(txtFile)) {
        transcription = fs.readFileSync(txtFile, 'utf8');
        fs.unlinkSync(txtFile); // Clean up txt file
      } else {
        transcription = stdout;
      }

      res.json({
        success: true,
        transcription: transcription.trim(),
        language: 'en',
        duration: req.file.size / 16000 / 2 // Approximate duration in seconds
      });
    });

  } catch (error) {
    console.error('STT error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Text-to-Speech endpoint (placeholder for future implementation)
app.post('/tts', async (req, res) => {
  const { text, voice = 'default' } = req.body;
  
  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  // Placeholder response - implement with your preferred TTS engine
  res.json({
    success: true,
    message: 'TTS endpoint ready. Implement your preferred TTS engine (e.g., Coqui TTS, Piper).',
    text,
    voice
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Voice service error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`🎤 Liafon Voice Service running on port ${PORT}`);
  console.log(`   STT: POST /stt`);
  console.log(`   TTS: POST /tts`);
  console.log(`   Health: GET /health`);
});
