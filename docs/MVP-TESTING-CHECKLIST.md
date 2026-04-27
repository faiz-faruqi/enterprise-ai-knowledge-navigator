# MVP Testing Checklist

Use this checklist to verify your MVP is working correctly.

---

## Pre-Flight Checks

### Environment Setup
- [ ] `.env.local` file exists in project root
- [ ] `OPENAI_API_KEY` is set and valid (starts with `sk-`)
- [ ] `OPENAI_MODEL` is set to `gpt-4` or `gpt-3.5-turbo`
- [ ] Node.js version is 18+ (`node --version`)
- [ ] Docker is running (`docker ps`)

### Dependencies
- [ ] Root dependencies installed (`npm install`)
- [ ] Backend dependencies installed (`cd backend && npm install`)
- [ ] Frontend dependencies installed (`cd frontend && npm install`)

---

## Component Tests

### 1. Weaviate (Vector Database)

```bash
# Start Weaviate
docker-compose up -d weaviate

# Wait 15 seconds for startup
sleep 15

# Test health endpoint
curl http://localhost:8080/v1/.well-known/ready
```

**Expected:** `{"status":"ok"}`

- [ ] Weaviate container is running
- [ ] Health endpoint returns OK
- [ ] No errors in logs: `docker logs ekn-weaviate`

### 2. Data Seeding

```bash
cd backend
npm run seed
```

**Expected Output:**
```
🌱 Starting vector database seeding...
✅ Vector store initialized
📚 Found X documents to process
✓ [1/X] ADR     ADR-001: Microservices Architecture Adoption
✓ [2/X] ADR     ADR-002: Message Queue Selection
🎉 Seeding complete!
```

- [ ] Seeding completes without errors
- [ ] All documents processed successfully
- [ ] Document count matches number of markdown files

**Verify in Weaviate:**
```bash
# Check document count
curl http://localhost:8080/v1/objects?class=Document | jq '.objects | length'
```

- [ ] Document count > 0

### 3. Backend API

```bash
# Start backend (in backend directory)
npm run dev
```

**Expected Output:**
```
🚀 Backend running on port 3006
📝 Environment: development
🔍 Vector DB: localhost:8080
✅ Vector store ready
```

**Test Endpoints:**

```bash
# Health check
curl http://localhost:3006/api/health
```
- [ ] Returns `{"status":"healthy"}`

```bash
# Status check
curl http://localhost:3006/api/status
```
- [ ] Returns status with `vectorDB.status: "ready"`
- [ ] Shows document count > 0

```bash
# Search test
curl "http://localhost:3006/api/search?q=microservices"
```
- [ ] Returns JSON with `answer`, `sources`, `metadata`
- [ ] Answer is not empty
- [ ] Sources array has items
- [ ] Response time < 10 seconds

### 4. Frontend

```bash
# Start frontend (in frontend directory)
npm run dev
```

**Expected Output:**
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
- Ready in X.Xs
```

**Browser Tests:**

Open http://localhost:3000

- [ ] Page loads without errors
- [ ] "Enterprise Knowledge Navigator" header visible
- [ ] Search input field present
- [ ] Three tabs visible: Search, Recommendations, Compliance
- [ ] Sample query buttons visible

---

## End-to-End Tests

### Test 1: Sample Query Button

1. Click "microservices architecture for financial services"
2. Wait for response (3-5 seconds)

**Verify:**
- [ ] Loading spinner appears
- [ ] Response appears after 3-5 seconds
- [ ] "AI-Generated Answer" section visible
- [ ] Answer text is relevant to query
- [ ] Sources section shows documents
- [ ] Each source has title, content preview, and relevance score
- [ ] Source types (GitHub/Confluence/Jira badges) visible
- [ ] No errors in browser console

### Test 2: Custom Query

1. Type "kafka vs rabbitmq" in search box
2. Click "Search" button

**Verify:**
- [ ] Search executes
- [ ] Response mentions both Kafka and RabbitMQ
- [ ] ADR-002 appears in sources
- [ ] Relevance scores are reasonable (> 0.7)

### Test 3: Empty Query

1. Clear search box
2. Click "Search" button

**Verify:**
- [ ] Error message or validation appears
- [ ] No API call made (check Network tab)

### Test 4: Unknown Topic

1. Search for "quantum computing blockchain AI"
2. Wait for response

**Verify:**
- [ ] Response indicates limited information
- [ ] No crash or error
- [ ] Graceful handling of no results

---

## Performance Tests

### Response Time

Run 3 searches and measure time:

1. "microservices" - Time: _____ seconds
2. "kafka" - Time: _____ seconds  
3. "architecture patterns" - Time: _____ seconds

**Targets:**
- [ ] All queries < 10 seconds
- [ ] Most queries < 5 seconds
- [ ] Vector search < 1 second (check backend logs)

### Concurrent Requests

Open 3 browser tabs, search simultaneously:

- [ ] All requests complete successfully
- [ ] No crashes or errors
- [ ] Response times reasonable

---

## Error Handling Tests

### Test 1: Weaviate Down

```bash
# Stop Weaviate
docker-compose stop weaviate

# Try search in browser
```

**Verify:**
- [ ] Error message displayed
- [ ] No crash
- [ ] Helpful error message

```bash
# Restart Weaviate
docker-compose start weaviate
sleep 15
```

### Test 2: Invalid OpenAI Key

```bash
# Edit .env.local, set invalid key
OPENAI_API_KEY=sk-invalid

# Restart backend
# Try search
```

**Verify:**
- [ ] Error caught and logged
- [ ] User sees error message
- [ ] Backend doesn't crash

```bash
# Restore valid key and restart
```

### Test 3: Network Issues

Simulate slow network in browser DevTools:
1. Open DevTools → Network tab
2. Set throttling to "Slow 3G"
3. Try search

**Verify:**
- [ ] Loading state shows
- [ ] Eventually completes or times out gracefully
- [ ] No UI freeze

---

## Data Quality Tests

### Test 1: Source Attribution

Search for "microservices"

**Verify:**
- [ ] Answer cites sources using [Document 1], [Document 2], etc.
- [ ] Source numbers match actual sources shown
- [ ] Source content is relevant

### Test 2: Relevance

Search for "kafka"

**Verify:**
- [ ] ADR-002 (Kafka vs RabbitMQ) appears in results
- [ ] Relevance score is high (> 0.8)
- [ ] Content preview shows Kafka-related text

### Test 3: Multiple Documents

Search for "architecture"

**Verify:**
- [ ] Multiple sources returned
- [ ] Sources are ranked by relevance
- [ ] Different document types shown

---

## Browser Compatibility

Test in multiple browsers:

### Chrome/Edge
- [ ] All features work
- [ ] No console errors
- [ ] UI renders correctly

### Firefox
- [ ] All features work
- [ ] No console errors
- [ ] UI renders correctly

### Safari (if available)
- [ ] All features work
- [ ] No console errors
- [ ] UI renders correctly

---

## Mobile Responsiveness

Test on mobile device or browser DevTools mobile view:

- [ ] Layout adapts to mobile
- [ ] Search input usable
- [ ] Results readable
- [ ] No horizontal scroll
- [ ] Buttons accessible

---

## Logs & Monitoring

### Backend Logs

Check backend terminal for:
- [ ] No error messages
- [ ] Search queries logged
- [ ] Response times logged
- [ ] Vector DB connection confirmed

### Weaviate Logs

```bash
docker logs ekn-weaviate --tail 50
```

- [ ] No error messages
- [ ] Successful queries logged
- [ ] No connection issues

### Browser Console

- [ ] No JavaScript errors
- [ ] No failed network requests
- [ ] No CORS errors

---

## Cost Tracking

After 10 test queries:

1. Check OpenAI usage: https://platform.openai.com/usage
2. Calculate cost per query

**Expected:**
- [ ] ~$0.03-0.06 per query with GPT-4
- [ ] ~$0.002 per query with GPT-3.5-turbo

---

## Documentation Tests

### README-MVP.md
- [ ] Instructions are clear
- [ ] All commands work
- [ ] Links are valid

### MVP-SETUP-GUIDE.md
- [ ] Setup steps work
- [ ] Troubleshooting helps
- [ ] Examples are accurate

### Code Comments
- [ ] Services have clear comments
- [ ] Complex logic explained
- [ ] Types are documented

---

## Final Checklist

### Functionality
- [ ] Search works end-to-end
- [ ] Results are relevant
- [ ] Sources are attributed
- [ ] Performance is acceptable
- [ ] Errors are handled gracefully

### Quality
- [ ] No crashes or errors
- [ ] Logs are clean
- [ ] UI is responsive
- [ ] Code is readable

### Documentation
- [ ] Setup guide works
- [ ] README is accurate
- [ ] Comments are helpful

### Ready for Demo
- [ ] Can demonstrate search
- [ ] Can explain architecture
- [ ] Can show source code
- [ ] Can discuss next steps

---

## Issues Found

Document any issues here:

| Issue | Severity | Status | Notes |
|-------|----------|--------|-------|
|       |          |        |       |

---

## Sign-Off

**Tested by:** _______________  
**Date:** _______________  
**Status:** ⬜ Pass ⬜ Fail ⬜ Needs Work

**Notes:**

---

## Next Steps After Testing

If all tests pass:
1. ✅ MVP is ready for use
2. 📝 Document any learnings
3. 🚀 Plan Phase 1 enhancements
4. 📊 Track usage and performance

If tests fail:
1. 🐛 Fix critical issues
2. 🔄 Re-test
3. 📝 Update documentation
4. 🤔 Adjust expectations

---

**Happy Testing!** 🧪
