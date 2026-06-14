# Liafon Voice Service

Speech-to-Text (STT) and Text-to-Speech (TTS) service using Whisper.cpp for efficient, local voice processing.

## Features

- **Speech-to-Text (STT)**: Convert audio files to text using Whisper.cpp with GGUF models
- **Text-to-Speech (TTS)**: Placeholder for TTS implementation (Coqui TTS, Piper, etc.)
- **Multiple Audio Formats**: Supports WAV, MP3, OGG, WebM
- **Local Processing**: No API costs, runs entirely on your infrastructure
- **Space Efficient**: Uses quantized GGUF models

## Installation

```bash
npm install
```

## Setup Whisper.cpp

1. Clone whisper.cpp:
```bash
git clone https://github.com/ggerganov/whisper.cpp.git
cd whisper.cpp
make
```

2. Download a GGUF model:
```bash
# Tiny model (~40MB) - fastest, lower accuracy
./models/download-ggml-model.sh tiny.en

# Base model (~74MB) - good balance
./models/download-ggml-model.sh base.en

# Small model (~244MB) - better accuracy
./models/download-ggml-model.sh small.en
```

## Configuration

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Update the paths in `.env`:
```env
PORT=3003
WHISPER_PATH=./whisper.cpp/main
WHISPER_MODEL_PATH=./models/ggml-base.en.bin
```

## Usage

### Start the service
```bash
npm run dev
```

### API Endpoints

#### Health Check
```bash
GET /health
```

#### Speech-to-Text
```bash
POST /stt
Content-Type: multipart/form-data

Form data:
- audio: [audio file]
```

Example with curl:
```bash
curl -X POST http://localhost:3003/stt \
  -F "audio=@recording.wav"
```

Response:
```json
{
  "success": true,
  "transcription": "Hello world",
  "language": "en",
  "duration": 2.5
}
```

#### Text-to-Speech
```bash
POST /tts
Content-Type: application/json

{
  "text": "Hello world",
  "voice": "default"
}
```

## Model Recommendations

For space efficiency, use these GGUF models:

| Model | Size | Quality | Use Case |
|-------|------|---------|----------|
| `tiny.en` | ~40MB | Basic | Quick testing, low-resource devices |
| `base.en` | ~74MB | Good | Production balance |
| `small.en` | ~244MB | Better | Higher accuracy needs |

Download links:
- https://huggingface.co/ggerganov/whisper.cpp/tree/main

## License

MIT
