# Node.js Production Runtime - Optimized for Memory
FROM node:20-alpine AS runtime

# Install audio processing dependencies (ffmpeg, sox)
RUN apk add --no-cache \
    ffmpeg \
    sox \
    libstdc++

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY src/ ./src/

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Set memory limits for Node.js
ENV NODE_OPTIONS="--max-old-space-size=256"

# Create uploads and models directories
RUN mkdir -p /app/uploads /app/models && chown -R nodejs:nodejs /app

# Change ownership and switch to non-root user
RUN chown -R nodejs:nodejs /app
USER nodejs

# Expose port
EXPOSE 3003

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3003/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["node", "src/index.js"]
