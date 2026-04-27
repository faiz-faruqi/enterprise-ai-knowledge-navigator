# MCP (Model Context Protocol) Integration Guide

## Overview

The Model Context Protocol (MCP) enables seamless integration with enterprise tools and systems. This guide explains how MCP servers are implemented and integrated in Enterprise Knowledge Navigator.

## MCP Architecture

```
┌─────────────────────────────────────────┐
│        Backend API (Express.js)         │
│  • Request routing                      │
│  • Response formatting                  │
│  • Error handling                       │
└────┬────────────────────────────────────┘
     │
     │ HTTP/JSON-RPC
     │
┌────┴──────────┬──────────────┬──────────────┐
│               │              │              │
▼               ▼              ▼              ▼
GitHub MCP   Confluence MCP  Jira MCP    Compliance MCP
│               │              │              │
└─────────────┬─┴──────────────┴──────────────┘
              │
              ▼ (Optional real connections)
         External APIs
    (GitHub, Confluence, Jira)
```

## MCP Server Implementation

### Standard MCP Server Structure

Each MCP server implements the Model Context Protocol specification:

```typescript
// mcp-servers/{service}/src/server.ts
import express from 'express';
import { MCPServer } from './types';

class GitHubMCP implements MCPServer {
  private app: express.Application;
  
  constructor() {
    this.app = express();
    this.setupRoutes();
  }
  
  private setupRoutes() {
    // JSON-RPC 2.0 endpoint
    this.app.post('/rpc', (req, res) => {
      const { method, params, id } = req.body;
      
      switch(method) {
        case 'search':
          return this.handleSearch(params, id, res);
        case 'getRepository':
          return this.handleGetRepository(params, id, res);
        default:
          return this.sendError(res, 'Method not found', id);
      }
    });
  }
  
  private async handleSearch(params: any, id: string, res: any) {
    try {
      const results = await this.searchRepositories(params.query);
      this.sendResult(res, { items: results }, id);
    } catch (error) {
      this.sendError(res, error.message, id);
    }
  }
  
  private sendResult(res: any, result: any, id: string) {
    res.json({
      jsonrpc: '2.0',
      result,
      id
    });
  }
  
  private sendError(res: any, message: string, id: string) {
    res.status(400).json({
      jsonrpc: '2.0',
      error: { code: -32000, message },
      id
    });
  }
}
```

## Implemented MCP Servers

### 1. GitHub MCP Server

**Port:** 3002  
**Purpose:** Access architecture repos, infrastructure-as-code, README files

**Endpoints:**

```typescript
// Search repositories
POST /rpc
{
  "jsonrpc": "2.0",
  "method": "search",
  "params": {
    "query": "microservices",
    "type": "repository",
    "limit": 10
  },
  "id": 1
}

// Response
{
  "jsonrpc": "2.0",
  "result": {
    "items": [
      {
        "id": "repo-123",
        "name": "microservices-starter",
        "url": "https://github.com/org/microservices-starter",
        "description": "Starter template for microservices",
        "stars": 250,
        "lastUpdated": "2024-01-15"
      }
    ]
  },
  "id": 1
}
```

**Mock Data Structure:**
```
mcp-servers/github-mcp/mock-data/
├── repositories.json      # Sample repos
├── readmes.json          # README content
└── architectures.json    # Architecture docs
```

**Real Connection (Optional):**
- Requires GitHub API token
- Searches via GitHub REST API v3
- Caches results in Redis

### 2. Confluence MCP Server

**Port:** 3003  
**Purpose:** Retrieve ADRs, design docs, runbooks

**Endpoints:**

```typescript
// Search documents
POST /rpc
{
  "jsonrpc": "2.0",
  "method": "search",
  "params": {
    "query": "architecture decision",
    "space": "ARCH",
    "limit": 5
  },
  "id": 1
}

// Response
{
  "jsonrpc": "2.0",
  "result": {
    "items": [
      {
        "id": "adr-001",
        "title": "ADR-001: Microservices Adoption",
        "url": "https://confluence.example.com/pages/adr-001",
        "space": "ARCH",
        "content": "...",
        "lastModified": "2024-01-10"
      }
    ]
  },
  "id": 1
}
```

**Mock Data Structure:**
```
mcp-servers/confluence-mcp/mock-data/
├── adrs.json             # Architecture Decision Records
├── design-docs.json      # Design documentation
└── runbooks.json         # Operational runbooks
```

### 3. Jira MCP Server

**Port:** 3004  
**Purpose:** Link architectural decisions to requirements and user stories

**Endpoints:**

```typescript
// Search issues
POST /rpc
{
  "jsonrpc": "2.0",
  "method": "search",
  "params": {
    "query": "microservices",
    "type": "epic",
    "project": "ARCH"
  },
  "id": 1
}

// Response
{
  "jsonrpc": "2.0",
  "result": {
    "items": [
      {
        "key": "ARCH-123",
        "type": "Epic",
        "summary": "Microservices Migration Project",
        "status": "In Progress",
        "description": "...",
        "linkedIssues": ["ARCH-124", "ARCH-125"],
        "url": "https://jira.example.com/browse/ARCH-123"
      }
    ]
  },
  "id": 1
}
```

**Mock Data Structure:**
```
mcp-servers/jira-mcp/mock-data/
├── epics.json            # Epics and initiatives
├── issues.json           # User stories and tasks
└── links.json            # Issue links and relationships
```

## Integration in Backend Service

### MCP Service (`backend/src/services/mcp_service.ts`)

```typescript
export class MCPService {
  private mcpServers: Map<string, string>;
  
  constructor() {
    this.mcpServers = new Map([
      ['github', process.env.GITHUB_MCP_URL],
      ['confluence', process.env.CONFLUENCE_MCP_URL],
      ['jira', process.env.JIRA_MCP_URL],
    ]);
  }
  
  async search(provider: string, query: string, params?: any) {
    const url = this.mcpServers.get(provider);
    if (!url) throw new Error(`Unknown MCP provider: ${provider}`);
    
    const payload = {
      jsonrpc: '2.0',
      method: 'search',
      params: { query, ...params },
      id: generateId()
    };
    
    try {
      const response = await axios.post(`${url}/rpc`, payload);
      return response.data.result;
    } catch (error) {
      logger.error(`MCP ${provider} error:`, error);
      // Fallback to cached data
      return this.getCachedResults(provider, query);
    }
  }
  
  private getCachedResults(provider: string, query: string) {
    // Return mock data as fallback
    return mockDataProvider.search(provider, query);
  }
}
```

### RAG Service Integration

```typescript
export class RAGService {
  async search(query: string) {
    // 1. Vector DB search
    const vectorResults = await this.vectorStore.search(query);
    
    // 2. Parallel MCP searches
    const [github, confluence, jira] = await Promise.all([
      this.mcpService.search('github', query),
      this.mcpService.search('confluence', query),
      this.mcpService.search('jira', query),
    ]);
    
    // 3. Combine and rank results
    const combined = this.combineResults({
      vector: vectorResults,
      github,
      confluence,
      jira
    });
    
    // 4. LLM synthesis
    return this.synthesizeResponse(combined, query);
  }
}
```

## Error Handling & Fallbacks

### Resilience Pattern

```
Request → MCP Server
   ↓
Success? → Return Result
   ↓ (timeout/error)
Fallback to Mock Data? → Return Mock
   ↓
Degrade Response → Return Partial
```

### Circuit Breaker Implementation

```typescript
class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private threshold = 5;
  private timeout = 60000; // 1 minute
  
  async execute(fn: () => Promise<any>) {
    if (this.isOpen()) {
      throw new Error('Circuit breaker is open');
    }
    
    try {
      const result = await fn();
      this.recordSuccess();
      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }
  
  private isOpen() {
    return this.failures >= this.threshold &&
           Date.now() - this.lastFailureTime < this.timeout;
  }
}
```

## Mock Data Management

### Data Structure (`data/` directory)

```
data/
├── sample-adrs/
│   ├── ADR-001-microservices-adoption.md
│   ├── ADR-002-kafka-vs-rabbitmq.md
│   └── ...
├── sample-docs/
│   ├── architecture-guidelines.md
│   ├── deployment-guide.md
│   └── ...
├── architecture-patterns/
│   ├── lambda-architecture.md
│   ├── event-driven-architecture.md
│   └── ...
└── embeddings/
    └── pre-computed-vectors.json
```

### Embedding Pre-computation

```bash
# Seed the vector database with sample data
npm run seed:data

# This script:
# 1. Reads all markdown files from /data
# 2. Generates embeddings using OpenAI
# 3. Stores in Weaviate
# 4. Caches in Redis
```

## Configuration

### Environment Variables

```bash
# MCP Server URLs
GITHUB_MCP_URL=http://localhost:3002
CONFLUENCE_MCP_URL=http://localhost:3003
JIRA_MCP_URL=http://localhost:3004

# Optional: Real API credentials
GITHUB_TOKEN=ghp_...
CONFLUENCE_API_TOKEN=...
JIRA_API_TOKEN=...

# MCP Configuration
MCP_TIMEOUT=5000
MCP_RETRY_ATTEMPTS=3
MCP_CACHE_TTL=1800
```

## Extending MCP Servers

### Adding a New MCP Server

1. **Create directory structure:**
   ```
   mcp-servers/new-mcp/
   ├── src/
   │   ├── server.ts
   │   ├── handlers.ts
   │   └── types.ts
   ├── mock-data/
   │   └── data.json
   ├── package.json
   └── tsconfig.json
   ```

2. **Implement server:**
   ```typescript
   // src/server.ts
   class NewMCP implements MCPServer {
     async handleSearch(query: string) {
       // Implementation
     }
   }
   ```

3. **Add to docker-compose.yml:**
   ```yaml
   new-mcp:
     build: ./mcp-servers/new-mcp
     ports:
       - "3005:3005"
   ```

4. **Register in backend:**
   ```typescript
   this.mcpServers.set('new', 'http://new-mcp:3005');
   ```

## Performance Optimization

### Caching Strategy

- **MCP Response Cache:** Redis (TTL: 30 minutes)
- **Search Results:** In-memory (LRU: 1000 items)
- **Embeddings:** Memory cache with size limit

### Rate Limiting

- GitHub MCP: 60 requests/min (GitHub API limit)
- Confluence MCP: 100 requests/min
- Jira MCP: 100 requests/min

## Testing MCP Servers

### Manual Testing

```bash
# Test GitHub MCP
curl -X POST http://localhost:3002/rpc \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "search",
    "params": {"query": "microservices"},
    "id": 1
  }'
```

### Integration Tests

```typescript
describe('MCP Integration', () => {
  it('should search GitHub repositories', async () => {
    const results = await mcpService.search('github', 'microservices');
    expect(results.items).toBeDefined();
    expect(results.items.length).toBeGreaterThan(0);
  });
});
```

## Production Considerations

1. **Authentication:** Implement JWT tokens for MCP server access
2. **Rate Limiting:** Enforce per-user rate limits
3. **Monitoring:** Track MCP server health and response times
4. **Failover:** Multiple instances of each MCP server
5. **Security:** Use service mesh for secure inter-service communication
