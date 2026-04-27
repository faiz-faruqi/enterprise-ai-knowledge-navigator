#!/bin/bash

# Start Weaviate with the correct environment file
echo "🚀 Starting Weaviate with environment from .env.local..."

# Stop any existing Weaviate container
docker-compose down weaviate 2>/dev/null

# Start Weaviate with .env.local
docker-compose --env-file .env.local up -d weaviate

echo "⏳ Waiting for Weaviate to be ready..."
sleep 15

# Check if Weaviate is ready
if curl -s http://localhost:8080/v1/.well-known/ready | grep -q "ok"; then
    echo "✅ Weaviate is ready!"
    echo ""
    echo "Next steps:"
    echo "  1. cd backend"
    echo "  2. npm run seed"
else
    echo "❌ Weaviate failed to start"
    echo "Check logs with: docker logs ekn-weaviate"
    exit 1
fi
