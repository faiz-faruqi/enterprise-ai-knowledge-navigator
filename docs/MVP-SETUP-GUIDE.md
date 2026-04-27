# MVP Setup Guide - Enterprise Knowledge Navigator

**Version:** 1.0  
**Date:** January 24, 2026  
**Status:** Ready for Testing

---

## Overview

This guide will help you set up and run the MVP version of the Enterprise Knowledge Navigator with **real RAG functionality** using Weaviate vector database and OpenAI embeddings.

---

## Prerequisites

### Required
- **Node.js** 18+ and npm 9+
- **Docker** and Docker Compose
- **OpenAI API Key** (for embeddings and GPT-4)

### Optional
- Git (for version control)
- VS Code (recommended IDE)

---

## Quick Start (5 Minutes)

### 1. Environment Setup

Create `.env.local` file in the project root:

```bash
# Copy example and edit
cp .env.example .env.local
```

Edit `.env.local` and add your OpenAI API key:

```bash
# OpenAI Configuration (REQUIRED)
OPENAI_API_KEY=sk-your-actual-api-key-here
OPENAI_MODEL=gpt-4

# Backend Configuration
PORT=3006
NODE_ENV=development

# Weaviate Configuration
WEAVIATE_URL=localhost:8080

# Frontend Configuration
NEXT_PUBLIC_API_URL=http://127.0.0.1:9000
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

cd ..
```

### 3. Start Weaviate

```bash
# Start only Weaviate (we'll run backend/frontend manually for development)
docker-compose up -d weaviate

# Wait for Weaviate to be ready (about 10-15 seconds)
sleep 15

# Verify Weaviate is running
curl http://localhost:8080/v1/.well-known/ready
# Should return: {"status":"ok"}
```

### 4. Seed the Vector Database

```bash
cd backend

# Run the seeding script
npm run seed
```

**Expected Output:**
```
🌱 Starting vector database seeding...
============================================================

🔌 Connecting to Weaviate at localhost:8080...
✅ Vector store initialized
📋 Schema "Document" already exists

📂 Scanning data directory: /path/to/project/data

📚 Found 2 documents to process

============================================================

✓ [1/2] ADR     ADR-001: Microservices Architecture Adoption
  └─ Tags: microservices, architecture, docker, kubernetes
✓ [2/2] ADR     ADR-002: Message Queue Selection - Kafka vs RabbitMQ
  └─ Tags: kafka, rabbitmq, microservices

============================================================

🎉 Seeding complete!

   ✓ Successfully processed: 2/2
   📊 Total documents in DB: 2

============================================================

✅ Vector database is ready for queries!
```

### 5. Start Backend

```bash
# In backend directory
npm run dev
```

**Expected Output:**
```
🚀 Backend running on port 3006
📝 Environment: development
🔍 Vector DB: localhost:8080
✅ Vector store ready
```

### 6. Start Frontend

```bash
# In a new terminal, from project root
cd frontend
npm run dev
```

**Expected Output:**
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
- Ready in 2.3s
```

### 7. Test the System

Open your browser to: **http://localhost:3000**

Try these sample queries:
- "microservices architecture"
- "kafka vs rabbitmq"
- "real-time analytics"

---

## Detailed Setup

### Verify Installation

#### Check Weaviate
```bash
# Health check
curl http://localhost:8080/v1/.well-known/ready

# Check schema
curl http://localhost:8080/v1/schema

# Count documents
curl http://localhost:8080/v1/objects?class=Document
```

#### Check Backend
```bash
# Health check
curl http://localhost:3006/api/health

# Status check
curl http://localhost:3006/api/status

# Test search
curl "http://localhost:3006/api/search?q=microservices"
```

#### Check Frontend
- Open http://localhost:3000
- Should see "Enterprise Knowledge Navigator" header
- Should see search interface with sample queries

---

## Adding More Documents

### 1. Create New ADR

Create a file in `data/sample-adrs/ADR-003-your-topic.md`:

```markdown
# ADR-003: Your Architecture Decision

**Date:** 2024-01-24  
**Status:** Accepted  
**Decision:** Brief description

## Context

Describe the context and problem...

## Decision

Explain the decision made...

## Consequences

**Positive:**
- ✅ Benefit 1
- ✅ Benefit 2

**Negative:**
- ⚠️ Challenge 1
- ⚠️ Challenge 2

## Lessons Learned

1. Lesson 1
2. Lesson 2

**Tags:** microservices, kubernetes, docker
```

### 2. Re-seed Database

```bash
cd backend
npm run seed
```

The new document will be added to the vector database!

---

## Testing the RAG System

### Test 1: Basic Search

```bash
curl "http://localhost:3006/api/search?q=microservices"
```

**Expected:** JSON response with:
- `answer`: AI-generated response
- `sources`: Array of relevant documents
- `metadata`: Generation stats

### Test 2: Specific Query

```bash
curl "http://localhost:3006/api/search?q=kafka+vs+rabbitmq"
```

**Expected:** Response referencing ADR-002

### Test 3: Frontend Search

1. Go to http://localhost:3000
2. Click "microservices architecture for financial services"
3. Wait 2-5 seconds
4. See AI-generated answer with sources

---

## Architecture Overview

```
┌─────────────────────────────────────────┐
│         Frontend (Next.js)              │
│         http://localhost:3000           │
└──────────────┬──────────────────────────┘
               │ HTTP
               ▼
┌─────────────────────────────────────────┐
│         Backend (Express)               │
│         http://localhost:3006           │
│         - RAG Service                   │
│         - Vector Store Service          │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
┌──────────────┐  ┌──────────────┐
│   Weaviate   │  │   OpenAI     │
│   :8080      │  │   API        │
│              │  │              │
│ - Embeddings │  │ - GPT-4      │
│ - Search     │  │ - Ada-002    │
└──────────────┘  └──────────────┘
```

---

## Troubleshooting

### Issue: Weaviate Connection Failed

**Symptoms:**
```
❌ Failed to initialize vector store: connect ECONNREFUSED
```

**Solution:**
```bash
# Check if Weaviate is running
docker ps | grep weaviate

# If not running, start it
docker-compose up -d weaviate

# Check logs
docker logs ekn-weaviate

# Restart if needed
docker-compose restart weaviate
```

### Issue: OpenAI API Key Error

**Symptoms:**
```
Error: Invalid API key
```

**Solution:**
1. Verify your API key in `.env.local`
2. Make sure it starts with `sk-`
3. Test the key:
```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY"
```

### Issue: No Documents Found

**Symptoms:**
```
⚠️  No markdown files found!
```

**Solution:**
```bash
# Check data directory exists
ls -la data/sample-adrs/

# If empty, you need to create ADR files
# See "Adding More Documents" section above
```

### Issue: Seeding Takes Too Long

**Symptoms:**
Seeding hangs or takes > 2 minutes

**Solution:**
- OpenAI API might be slow
- Check your internet connection
- Verify OpenAI API status: https://status.openai.com/
- Try again in a few minutes

### Issue: Frontend Can't Connect to Backend

**Symptoms:**
```
Failed to fetch
```

**Solution:**
1. Check backend is running on port 3006
2. Verify `NEXT_PUBLIC_API_URL` in `.env.local`
3. Check CORS settings in backend
4. Try: `curl http://localhost:3006/api/health`

---

## Performance Expectations

### MVP Performance Targets

| Metric | Target | Typical |
|--------|--------|---------|
| Vector Search | < 500ms | 100-200ms |
| LLM Generation | < 5s | 2-4s |
| Total Query | < 6s | 3-5s |
| Documents | 2-50 | 2 |

### Scaling Considerations

- **2-10 documents:** Works great
- **10-50 documents:** Good performance
- **50-100 documents:** May need optimization
- **100+ documents:** Consider caching

---

## Next Steps

### Phase 0 Complete ✅

You now have:
- ✅ Real vector database (Weaviate)
- ✅ Real embeddings (OpenAI Ada-002)
- ✅ Real RAG (LangChain + GPT-4)
- ✅ Working search interface
- ✅ End-to-end flow

### Phase 1: Enhancement (Optional)

To improve the system:

1. **Add More Data**
   - Create 10-20 more ADRs
   - Add architecture patterns
   - Add design documents

2. **Improve Prompts**
   - Better system prompts
   - Few-shot examples
   - Output formatting

3. **Add Caching**
   - Redis for query results
   - Reduce OpenAI costs
   - Faster responses

4. **Error Handling**
   - Better error messages
   - Retry logic
   - Fallback responses

5. **Monitoring**
   - Request logging
   - Performance metrics
   - Cost tracking

---

## Cost Estimation

### OpenAI API Costs (Approximate)

**Per Query:**
- Embedding (search): $0.0001
- GPT-4 generation: $0.03-0.06
- **Total per query:** ~$0.03-0.06

**Monthly (100 queries/day):**
- ~$90-180/month

**Tips to Reduce Costs:**
- Use GPT-3.5-turbo instead of GPT-4 ($0.002 per query)
- Implement caching for common queries
- Limit context size

---

## Development Workflow

### Daily Development

```bash
# Terminal 1: Weaviate (keep running)
docker-compose up weaviate

# Terminal 2: Backend
cd backend
npm run dev

# Terminal 3: Frontend
cd frontend
npm run dev
```

### Adding New Features

1. Make changes to code
2. Backend auto-reloads (tsx watch)
3. Frontend auto-reloads (Next.js)
4. Test in browser

### Updating Documents

```bash
# Add/edit markdown files in data/
# Then re-seed
cd backend
npm run seed
```

---

## Support

### Common Commands

```bash
# Restart everything
docker-compose restart
cd backend && npm run dev &
cd frontend && npm run dev &

# Check logs
docker logs ekn-weaviate
# Backend logs in terminal
# Frontend logs in terminal

# Reset vector database
docker-compose down -v
docker-compose up -d weaviate
cd backend && npm run seed
```

### Getting Help

1. Check this guide first
2. Review error messages carefully
3. Check Docker logs: `docker logs ekn-weaviate`
4. Verify environment variables
5. Test each component individually

---

## Success Checklist

- [ ] Weaviate running and accessible
- [ ] OpenAI API key configured
- [ ] Documents seeded successfully
- [ ] Backend health check passes
- [ ] Frontend loads correctly
- [ ] Search returns real results
- [ ] Results include AI-generated answers
- [ ] Sources are displayed
- [ ] No errors in console

---

## What's Different from Before?

### Before (Mock Data)
- ❌ Fake responses
- ❌ No real search
- ❌ Static results
- ❌ No embeddings

### Now (Real RAG)
- ✅ Real vector search
- ✅ Real embeddings
- ✅ AI-generated answers
- ✅ Semantic search
- ✅ Source attribution
- ✅ Production-ready architecture

---

## Congratulations! 🎉

You now have a working RAG system with:
- Real vector database
- Semantic search
- AI-powered answers
- Source attribution
- Extensible architecture

**Ready to build more!** 🚀
