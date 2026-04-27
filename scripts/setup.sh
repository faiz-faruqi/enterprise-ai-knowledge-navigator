#!/bin/bash

set -e

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║  Enterprise Knowledge Navigator - Setup Script               ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose"
    exit 1
fi

echo "✅ All prerequisites are installed"
echo ""

# Create environment file
echo "🔧 Setting up environment..."
if [ -f .env ]; then
    echo "⚠️  .env file already exists. Skipping..."
else
    cp .env.example .env
    echo "✅ Created .env file from template"
    echo "⚠️  IMPORTANT: Update .env with your OpenAI API key before running"
fi
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
echo ""

echo "  ⏳ Installing root dependencies..."
npm install

echo ""
echo "  ⏳ Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "  ⏳ Installing backend dependencies..."
cd backend
npm install
cd ..

echo ""
echo "  ⏳ Installing MCP server dependencies..."
cd mcp-servers/github-mcp
npm install
cd ../../mcp-servers/confluence-mcp
npm install
cd ../../mcp-servers/jira-mcp
npm install
cd ../../..

echo ""
echo "✅ All dependencies installed"
echo ""

# Create directories
echo "📁 Creating project directories..."
mkdir -p data/sample-adrs
mkdir -p data/sample-docs
mkdir -p data/architecture-patterns
mkdir -p data/embeddings
mkdir -p frontend/src/app
mkdir -p frontend/src/components
mkdir -p frontend/src/lib
mkdir -p frontend/src/hooks
mkdir -p frontend/public
mkdir -p backend/src/routes
mkdir -p backend/src/services
mkdir -p backend/src/models
mkdir -p backend/src/middleware
mkdir -p backend/src/utils
mkdir -p backend/src/config
mkdir -p backend/tests
mkdir -p mcp-servers/github-mcp/src
mkdir -p mcp-servers/github-mcp/mock-data
mkdir -p mcp-servers/confluence-mcp/src
mkdir -p mcp-servers/confluence-mcp/mock-data
mkdir -p mcp-servers/jira-mcp/src
mkdir -p mcp-servers/jira-mcp/mock-data
mkdir -p docs
echo "✅ Project directories created"
echo ""

# Create gitignore
echo "📝 Creating .gitignore..."
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
*.pnp
.pnp.js

# Testing
coverage/

# Production
dist/
build/
.next/
out/

# Environment
.env
.env.local
.env.*.local

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Editor
.vscode/
.idea/
*.swp
*.swo
*~
.DS_Store

# Docker
.docker

# Cache
.cache/
.eslintcache

# OS
Thumbs.db
EOF
echo "✅ .gitignore created"
echo ""

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║  ✅ Setup Complete!                                          ║"
echo "╠═══════════════════════════════════════════════════════════════╣"
echo "║  Next Steps:                                                 ║"
echo "║  1. Update .env with your OpenAI API key                    ║"
echo "║  2. Run: npm run docker:up     (start all services)         ║"
echo "║  3. Run: npm run seed:data     (populate vector DB)         ║"
echo "║  4. Open: http://localhost:3000 (frontend)                  ║"
echo "║                                                              ║"
echo "║  Commands:                                                   ║"
echo "║  • npm run dev             - Start all services             ║"
echo "║  • npm run docker:up       - Start Docker services          ║"
echo "║  • npm run docker:down     - Stop Docker services           ║"
echo "║  • npm run test            - Run all tests                  ║"
echo "║  • npm run seed:data       - Populate database              ║"
echo "║                                                              ║"
echo "║  Documentation:                                              ║"
echo "║  • README.md               - Project overview               ║"
echo "║  • docs/ARCHITECTURE.md    - System design                  ║"
echo "║  • docs/MCP-INTEGRATION.md - MCP setup guide                ║"
echo "║                                                              ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
