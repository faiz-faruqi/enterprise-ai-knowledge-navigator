# System Architecture

## Overview

Enterprise Knowledge Navigator is a RAG (Retrieval-Augmented Generation) + MCP (Model Context Protocol) powered system designed to help enterprise architects make better decisions by leveraging institutional knowledge.

```
┌──────────────────────────────────────────────────────────────┐
│                     Frontend Layer (Next.js)                 │
│  • Search Interface  • Results Visualization  • Dashboard    │
└──────────────────────────┬───────────────────────────────────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
         ▼                 ▼                 ▼
    ┌─────────────┐  ┌──────────┐  ┌──────────────┐
    │   API GW    │  │Validation│  │   Cache      │
    │ (Express)   │  │ (Zod)    │  │   (Redis)    │
    └──────┬──────┘  └──────────┘  └──────────────┘
           │
           ▼
    ┌──────────────────────────────────────┐
    │     RAG Orchestration Service        │
    │  • Query Processing                  │
    │  • Context Retrieval & Ranking       │
    │  • LLM Integration (OpenAI)          │
    │  • Response Generation               │
    └────┬─────────────────────────┬───────┘
         │                         │
         ▼                         ▼
    ┌──────────────┐      ┌──────────────────┐
    │  Vector DB   │      │  MCP Servers     │
    │ (Weaviate)   │      │                  │
    │              │      │ • GitHub         │
    │ Indexes:     │      │ • Confluence     │
    │ • ADRs       │      │ • Jira           │
    │ • Docs       │      │                  │
    │ • Patterns   │      └──────────────────┘
    └──────────────┘
         ▲
         │
    ┌────┴───────────┐
    │  Knowledge Base│
    │ • Sample ADRs  │
    │ • Docs         │
    │ • Patterns     │
    └────────────────┘
```

## Component Architecture

### 1. Frontend Layer (Next.js 14)

**Technology Stack:**
- Next.js 14 with App Router
- TypeScript for type safety
- Tailwind CSS for styling
- React Query for state management
- Axios for API communication

**Key Components:**
- `SearchInterface` - Main query input and search controls
- `ResultCard` - Display individual search results with sources
- `ArchitectureViewer` - Visualize architecture diagrams
- `ComplianceChecker` - Show compliance analysis
- `Dashboard` - Overview of recent queries and insights

**API Routes:**
```
GET  /api/search         - Execute search query
GET  /api/results/:id    - Fetch detailed result
GET  /api/mcp/:provider  - Proxy MCP server requests
POST /api/feedback       - User feedback on results
```

### 2. Backend API Layer (Express.js)

**Architecture:**
```
Express Server
├── Routes (HTTP endpoints)
│   ├── /api/search
│   ├── /api/results
│   ├── /api/mcp
│   └── /api/health
├── Middleware
│   ├── Authentication (JWT)
│   ├── Error Handling
│   ├── Logging (Winston)
│   └── Rate Limiting
├── Services
│   ├── RAG Service
│   ├── Vector Store Service
│   ├── MCP Service
│   └── Database Service
└── Models
    ├── User
    ├── SearchQuery
    ├── Result
    └── Feedback
```

**Key Services:**

#### RAG Service (`rag_service.ts`)
- Orchestrates search and generation pipeline
- Manages LangChain integration
- Handles prompt engineering
- Implements caching for common queries

#### Vector Store Service (`vector_store.ts`)
- CRUD operations on Weaviate
- Embedding generation
- Index management
- Similarity search

#### MCP Service (`mcp_service.ts`)
- Routes requests to appropriate MCP server
- Handles response formatting
- Implements circuit breaker pattern
- Manages fallbacks

### 3. RAG Orchestration

**Query Processing Pipeline:**
```
1. Input Query
   ↓
2. Query Preprocessing
   - Tokenization
   - Entity recognition
   - Intent classification
   ↓
3. Vector Search
   - Generate embeddings (OpenAI Ada-002)
   - Search Weaviate for similar documents
   - Retrieve top-K results
   ↓
4. MCP Context Retrieval
   - Call GitHub MCP for code references
   - Call Confluence MCP for ADRs
   - Call Jira MCP for related issues
   ↓
5. Context Ranking
   - Score by relevance
   - Filter by recency
   - Deduplicate results
   ↓
6. LLM Synthesis
   - Compile prompt with context
   - Call OpenAI GPT-4
   - Stream response to client
   ↓
7. Response with Citations
```

### 4. Vector Database (Weaviate)

**Schema:**

```graphql
type Document {
  id: String!
  title: String!
  content: String!
  source: String!
  type: String!  # ADR, Doc, Pattern, Standard
  author: String
  createdAt: DateTime!
  updatedAt: DateTime!
  tags: [String!]
  embedding: [Float!]
}

type SearchResult {
  document: Document!
  relevanceScore: Float!
  sources: [String!]
  reasoning: String
}
```

### 5. MCP Server Integration

**Protocol:** JSON-RPC over HTTP

**Standard Request Format:**
```json
{
  "jsonrpc": "2.0",
  "method": "search",
  "params": {
    "query": "microservices architecture",
    "limit": 10
  },
  "id": 1
}
```

**Standard Response Format:**
```json
{
  "jsonrpc": "2.0",
  "result": {
    "items": [
      {
        "id": "REPO-123",
        "title": "Architecture for E-commerce",
        "url": "https://github.com/...",
        "relevance": 0.95
      }
    ]
  },
  "id": 1
}
```

## Data Flow Example

### Search Query: "Real-time analytics platform"

```
1. Frontend sends query to /api/search
   POST /api/search
   { "query": "Real-time analytics platform" }

2. Backend RAG Service:
   a) Query preprocessing
      - Intent: "Architecture Pattern Search"
      - Entities: ["real-time", "analytics", "platform"]
   
   b) Vector DB Search
      - Generate embedding for query
      - Search for similar ADRs, docs, patterns
      - Result: 8 matching documents (relevance > 0.7)
   
   c) MCP Requests (parallel)
      - GitHub MCP: Search repos for "real-time analytics"
      - Confluence MCP: Search ADRs and design docs
      - Jira MCP: Find related epics and user stories
   
   d) Context Compilation
      - Combine results: 8 docs + 5 repos + 3 ADRs + 4 epics
      - Rank by relevance and recency
      - Select top 10 for LLM
   
   e) LLM Synthesis
      - Build prompt with context
      - Call GPT-4
      - Stream response
   
   f) Response Generation
      - {
          "answer": "Based on your search...",
          "sources": [
            { "title": "ADR-001", "url": "...", "type": "ADR" },
            { "title": "Project ALPHA", "url": "...", "type": "GitHub" }
          ],
          "compliance": {
            "status": "compliant",
            "standards": ["PCI-DSS", "GDPR"]
          }
        }

3. Frontend renders results
   - Display synthesized answer
   - Show sources with links
   - Display architecture diagrams (from GitHub)
   - Show compliance status
```

## Deployment Architecture

### Development
- Docker Compose orchestrates all services
- Services communicate via Docker network
- Volumes for code hot-reloading

### Production
- Kubernetes deployment ready
- Services: Frontend (Next.js), API (Express), MCP Servers
- Database: Managed PostgreSQL
- Cache: Managed Redis
- Vector DB: Weaviate cluster

## Security Architecture

1. **API Authentication:** JWT tokens
2. **Database:** PostgreSQL with encryption at rest
3. **Transport:** TLS 1.3 for all connections
4. **Rate Limiting:** Redis-backed rate limiting
5. **Audit Logging:** All queries and decisions logged
6. **CORS:** Configurable per environment

## Performance Considerations

### Caching Strategy
- Query results cached in Redis (TTL: 1 hour)
- Embeddings cached (LRU: 1000 documents)
- MCP responses cached (TTL: 30 minutes)

### Optimization Techniques
- Lazy loading of documents
- Pagination for large result sets
- Streaming LLM responses
- Parallel MCP requests
- Vector DB indexing optimization

### Expected Performance
- Vector search: < 500ms
- LLM generation: < 3s
- Total request: < 5s p95
- Throughput: 1000 req/min per instance

## Scalability

**Horizontal Scaling:**
- Load balance API servers
- Distribute MCP servers
- Weaviate cluster mode
- PostgreSQL replication

**Vertical Scaling:**
- Increase Weaviate memory
- Add Redis shards
- Upgrade API server specs

## Monitoring & Observability

**Logging:** Winston to stdout/file
**Tracing:** Request ID propagation
**Metrics:** Prometheus-compatible endpoints
**Dashboards:** Grafana integration
