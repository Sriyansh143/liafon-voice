# 🎙️ Liafon Voice Service

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Whisper](https://img.shields.io/badge/Whisper.cpp-STT-orange)](https://github.com/ggerganov/whisper.cpp)
[![Memory](https://img.shields.io/badge/Memory%20Limit-256MB-green)]()

**100% free & open-source** Speech-to-Text service using Whisper.cpp with quantized GGUF models. All audio processing happens server-side to keep mobile clients lightweight and battery-efficient.

> ⚠️ **Governed by the [Project Constitution](../liafon-cloud/PROJECT_CONSTITUTION.md)**. Adheres to FOSS-only mandate and thin-client architecture.

## 🎯 Purpose

Provides voice transcription while maintaining:
- **Zero API costs** - No Google Speech, AWS Transcribe, or Azure fees
- **Privacy first** - Audio never leaves your servers
- **Mobile efficiency** - Heavy audio processing on server, small text responses
- **Memory safety** - Strict 256MB container limit

## 🏗️ Architecture Role

- **Port:** 3003
- **Memory Limit:** 256MB (Node.js), Whisper.cpp runs separately
- **Function:** Audio preprocessing, speech-to-text transcription
- **Dependencies:** Whisper.cpp (local binary)

## 🚀 Quick Start

### Prerequisites

**Docker (Recommended):**
```bash
# From root directory - includes all dependencies
docker-compose up voice
```

**Manual Setup:**
1. Install build tools: `apt-get install build-essential`
2. Clone Whisper.cpp:
   ```bash
   git clone https://github.com/ggerganov/whisper.cpp.git
   cd whisper.cpp && make
   ```
3. Download model:
   ```bash
   ./models/download-ggml-model.sh base.en
   ```

### Installation

```bash
npm install
cp .env.example .env
npm run dev
```

## 📡 API Endpoints

| Endpoint | Method | Description | Memory Impact |
| :--- | :--- | :--- | :--- |
| `/health` | GET | Service health check | Minimal |
| `/stt` | POST | **Speech-to-Text** | Medium-High |
| `/stt/stream` | POST | Streaming transcription | Medium |
| `/languages` | GET | Supported languages | Low |

## 💡 Usage Examples

### Speech-to-Text

```bash
curl -X POST http://localhost:3003/stt \
  -F "audio=@recording.wav" \
  -F "language=en" \
  -F "model=base.en"
```

**Response:**
```json
{
  "success": true,
  "transcription": "Hello world, this is a test.",
  "language": "en",
  "duration": 2.5,
  "processingTime": "1.8s",
  "confidence": 0.96
}
```

### Supported Audio Formats

- WAV (recommended, uncompressed)
- MP3
- OGG
- WebM
- FLAC
- M4A

## 🔒 Security & Performance

- **File Size Limit:** 10MB max (~60 seconds audio)
- **Format Validation:** Only accepted audio formats
- **Rate Limiting:** 30 requests/15min per IP (resource-intensive)
- **CORS:** Whitelist-only origins
- **Graceful Shutdown:** Completes current transcription before exit
- **Memory Limit:** `NODE_OPTIONS="--max-old-space-size=256"`

## 📊 Model Recommendations

| Model | Size | Quality | Speed | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| `tiny.en` | ~40MB | Basic | ⚡⚡⚡ | Testing, low-resource |
| `base.en` | ~74MB | Good | ⚡⚡ | **Default** - Production balance |
| `small.en` | ~244MB | Better | ⚡ | High accuracy needs |
| `medium.en` | ~769MB | Best | 🐌 | Critical applications |

> 📱 **Mobile Strategy:** Use `base.en` for optimal server resource usage and fast response times. For multilingual support, use `base` (non-.en).

## ⚙️ Configuration Options

| Parameter | Values | Description |
| :--- | :--- | :--- |
| `language` | ISO code | Target language (auto-detected if omitted) |
| `model` | tiny/base/small | Whisper model to use |
| `translate` | true/false | Translate to English |

## 🐳 Docker Configuration

Multi-stage build with FFmpeg and audio tools:

```dockerfile
FROM node:18-alpine
RUN apk add --no-cache ffmpeg sox
ENV NODE_OPTIONS="--max-old-space-size=256"
```

## 🤝 Contributing

Follow the **[Project Constitution](../liafon-cloud/PROJECT_CONSTITUTION.md)**:
1. No paid STT APIs (Google Speech, AWS Transcribe, etc.)
2. Maintain 256MB memory limit
3. Support streaming for long audio files
4. Validate file types and sizes strictly

## 📄 License

MIT License - Free for commercial and personal use

---
*Powered by Whisper.cpp • 100% Open Source • Server-Side Processing*
