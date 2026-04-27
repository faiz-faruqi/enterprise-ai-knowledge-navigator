# Enterprise Knowledge Navigator - MVP

**🎉 Real RAG System with Vector Database**

---

## What's New in MVP?

This MVP replaces mock data with **real RAG functionality**:

✅ **Real Vector Database** - Weaviate with OpenAI embeddings  
✅ **Semantic Search** - Find documents by meaning, not just keywords  
✅ **AI-Generated Answers** - GPT-4 synthesizes responses from your docs  
✅ **Source Attribution** - Every answer cites its sources  
✅ **Production Architecture** - Scalable, extensible design  

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- Docker & Docker Compose
- OpenAI API Key

### 2. Setup (5 minutes)

```bash
# 1. Configure environment
cp .env.example .env.local
# Edit .env.local and add your OPENAI_API_KEY

# 2. Install dependencies
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..

# 3. Start Weaviate
docker-compose up -d weaviate

# 4. Seed vector database
cd backend
npm run seed

# 5. Start backend
npm run dev
```

In another terminal:
```bash
# 6. Start frontend
cd frontend
npm run dev
```

### 3. Test It!

Open http://localhost:3000 and try:
- "microservices architecture"
- "kafka vs rabbitmq"

---

## Architecture

```
Frontend (Next.js) → Backend (Express) → Weaviate (Vector DB)
                                      → OpenAI (GPT-4)
```

**Simple, focused, and working!**

---

## What's Included

### Core Services
- [`backend/src/services/vector-store.service.ts`](backend/src/services/vector-store.service.ts) - Weaviate integration
- [`backend/src/services/rag.service.ts`](backend/src/services/rag.service.ts) - RAG orchestration
- [`backend/src/scripts/seed-vector-db.ts`](backend/src/scripts/seed-vector-db.ts) - Data seeding

### Documentation
- [`docs/MVP-SETUP-GUIDE.md`](docs/MVP-SETUP-GUIDE.md) - Detailed setup instructions
- [`plans/mvp-implementation-plan.md`](plans/mvp-implementation-plan.md) - Implementation details
- [`plans/architectural-improvements.md`](plans/architectural-improvements.md) - Future enhancements

---

## How It Works

1. **User enters query** → Frontend sends to backend
2. **Vector search** → Weaviate finds similar documents using embeddings
3. **Context building** → Top 5 documents compiled
4. **AI generation** → GPT-4 synthesizes answer from context
5. **Response** → Answer + sources returned to user

**All in 3-5 seconds!**

---

## Adding Your Own Documents

Create markdown files in `data/sample-adrs/`:

```markdown
# ADR-003: Your Decision

**Date:** 2024-01-24  
**Status:** Accepted

## Context
Your context here...

## Decision
Your decision here...

**Tags:** microservices, kubernetes
```

Then re-seed:
```bash
cd backend
npm run seed
```

---

## Troubleshooting

### Weaviate not connecting?
```bash
docker-compose restart weaviate
docker logs ekn-weaviate
```

### OpenAI API errors?
- Check your API key in `.env.local`
- Verify it starts with `sk-`

### No results?
- Make sure you ran `npm run seed`
- Check backend logs for errors

**See [`docs/MVP-SETUP-GUIDE.md`](docs/MVP-SETUP-GUIDE.md) for detailed troubleshooting**

---

## Performance

- **Vector Search:** ~100-200ms
- **AI Generation:** ~2-4s
- **Total Query:** ~3-5s

**Good enough for MVP!**

---

## What's Next?

### Phase 1: Enhancement
- Add more documents (10-20 ADRs)
- Improve prompts
- Add caching (Redis)
- Better error handling

### Phase 2: Scale
- Monitoring & metrics
- Performance optimization
- Testing suite
- Deployment automation

**See [`plans/mvp-implementation-plan.md`](plans/mvp-implementation-plan.md) for roadmap**

---

## Cost Estimate

**OpenAI API:**
- ~$0.03-0.06 per query
- ~$90-180/month for 100 queries/day

**Tips to reduce:**
- Use GPT-3.5-turbo instead of GPT-4
- Implement caching
- Limit context size

---

## Key Files

```
backend/
├── src/
│   ├── services/
│   │   ├── vector-store.service.ts  ← Weaviate integration
│   │   └── rag.service.ts           ← RAG logic
│   ├── scripts/
│   │   └── seed-vector-db.ts        ← Data seeding
│   └── index.ts                     ← Main server
├── package.json                     ← Dependencies
└── tsconfig.json

frontend/
├── src/
│   ├── app/
│   │   └── page.tsx                 ← Main page
│   └── components/
│       └── SearchComponent.tsx      ← Search UI
└── package.json

data/
└── sample-adrs/                     ← Your documents
    ├── ADR-001-microservices-adoption.md
    └── ADR-002-kafka-vs-rabbitmq.md

docs/
├── MVP-SETUP-GUIDE.md               ← Setup instructions
└── ARCHITECTURE.md                  ← System design

plans/
├── mvp-implementation-plan.md       ← Implementation plan
└── architectural-improvements.md    ← Future roadmap
```

---

## Success Criteria ✅

- [x] Real vector database integration
- [x] Semantic search working
- [x] AI-generated answers
- [x] Source attribution
- [x] End-to-end flow
- [x] < 5 second response time
- [x] Extensible architecture

**MVP Complete!** 🎉

---

## Support

1. Read [`docs/MVP-SETUP-GUIDE.md`](docs/MVP-SETUP-GUIDE.md)
2. Check error messages
3. Review Docker logs
4. Test components individually

---

## License

MIT

---

**Built with ❤️ for enterprise architects**

Ready to scale? See [`plans/architectural-improvements.md`](plans/architectural-improvements.md) for next steps!
