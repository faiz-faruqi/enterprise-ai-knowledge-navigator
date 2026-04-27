# Quick Start Guide - 5 Minutes to Running RAG System

## Prerequisites
- ✅ Node.js 18+ installed
- ✅ Docker installed and running
- ✅ OpenAI API key

## Step 1: Configure API Key (30 seconds)

Edit `.env.local` in the project root and add your OpenAI API key:

```bash
OPENAI_API_KEY=sk-proj-your-actual-key-here
OPENAI_MODEL=gpt-3.5-turbo  # Cheaper! Or use gpt-4
```

**No quotes needed!** Just paste your key directly.

## Step 2: Install Dependencies (2 minutes)

```bash
# Install all dependencies
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

## Step 3: Start Weaviate (30 seconds)

```bash
# Use the helper script
bash scripts/start-weaviate.sh
```

**Or manually:**
```bash
docker-compose --env-file .env.local up -d weaviate
sleep 15
curl http://localhost:8080/v1/.well-known/ready
```

## Step 4: Seed the Database (30 seconds)

```bash
cd backend
npm run seed
```

**Expected output:**
```
🌱 Starting vector database seeding...
✅ Vector store initialized
📚 Found 2 documents to process
✓ [1/2] ADR     ADR-001: Microservices Architecture Adoption
✓ [2/2] ADR     ADR-002: Message Queue Selection
🎉 Seeding complete!
```

## Step 5: Start Backend (10 seconds)

```bash
# In backend directory
npm run dev
```

**Expected output:**
```
🚀 Backend running on port 3006
✅ Vector store ready
```

## Step 6: Start Frontend (10 seconds)

```bash
# In a new terminal, from project root
cd frontend
npm run dev
```

**Expected output:**
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
```

## Step 7: Test It! (30 seconds)

1. Open http://localhost:3000
2. Click "microservices architecture for financial services"
3. Wait 3-5 seconds
4. See AI-generated answer with sources!

---

## Troubleshooting

### "Incorrect API key provided"
- Check your API key in `.env.local`
- Make sure it starts with `sk-`
- Restart Weaviate: `bash scripts/start-weaviate.sh`

### "Weaviate connection failed"
```bash
# Check if Weaviate is running
docker ps | grep weaviate

# Check logs
docker logs ekn-weaviate

# Restart
bash scripts/start-weaviate.sh
```

### "No documents found"
```bash
# Check data directory
ls -la data/sample-adrs/

# Re-seed
cd backend && npm run seed
```

---

## What's Next?

### Add More Documents
Create markdown files in `data/sample-adrs/`:

```markdown
# ADR-003: Your Decision

**Date:** 2024-01-24  
**Status:** Accepted

## Context
Your context...

## Decision
Your decision...
```

Then re-seed:
```bash
cd backend && npm run seed
```

### Reduce Costs
Edit `.env.local`:
```bash
OPENAI_MODEL=gpt-3.5-turbo  # ~$0.002 per query vs $0.03 for GPT-4
```

### Learn More
- [`README-MVP.md`](README-MVP.md) - Overview
- [`docs/MVP-SETUP-GUIDE.md`](docs/MVP-SETUP-GUIDE.md) - Detailed guide
- [`docs/MVP-TESTING-CHECKLIST.md`](docs/MVP-TESTING-CHECKLIST.md) - Testing

---

## Daily Development Workflow

```bash
# Terminal 1: Weaviate (keep running)
bash scripts/start-weaviate.sh

# Terminal 2: Backend
cd backend && npm run dev

# Terminal 3: Frontend
cd frontend && npm run dev
```

---

## Success Checklist

- [ ] Weaviate running (check: `docker ps`)
- [ ] Documents seeded (check: seed output shows ✓)
- [ ] Backend running (check: http://localhost:3006/api/health)
- [ ] Frontend running (check: http://localhost:3000)
- [ ] Search works (try a query!)

---

**You're ready to go!** 🚀

For detailed documentation, see [`docs/MVP-SETUP-GUIDE.md`](docs/MVP-SETUP-GUIDE.md)
