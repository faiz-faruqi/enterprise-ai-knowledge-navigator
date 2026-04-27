# Project Structure Overview

## Complete Folder Structure

```
enterprise-knowledge-navigator/
├── README.md                                    # Main project documentation
├── LICENSE                                      # MIT License
├── package.json                                 # Root workspace config
├── docker-compose.yml                           # Docker services orchestration
├── .env.example                                 # Environment template
├── PROJECT-STRUCTURE.md                         # This file
│
├── frontend/                                    # Next.js Frontend Application
│   ├── package.json                             # Frontend dependencies
│   ├── tsconfig.json                            # TypeScript configuration
│   ├── next.config.js                           # Next.js configuration
│   ├── tailwind.config.js                       # Tailwind CSS config
│   ├── Dockerfile                               # Frontend container image
│   ├── src/
│   │   ├── app/                                 # Next.js 14 App Router
│   │   │   ├── page.tsx                         # Home page
│   │   │   ├── layout.tsx                       # Root layout
│   │   │   ├── globals.css                      # Global styles
│   │   │   └── api/                             # API routes (optional)
│   │   ├── components/                          # React components
│   │   │   ├── SearchInterface.tsx              # Main search input
│   │   │   ├── ResultCard.tsx                   # Result display
│   │   │   ├── ArchitectureViewer.tsx           # Diagram viewer
│   │   │   └── ComplianceChecker.tsx            # Compliance display
│   │   ├── lib/                                 # Utilities
│   │   │   ├── api.ts                           # API client
│   │   │   └── types.ts                         # TypeScript types
│   │   └── hooks/                               # Custom React hooks
│   └── public/                                  # Static assets
│       ├── diagrams/                            # Architecture diagrams
│       └── images/                              # Images
│
├── backend/                                     # Express.js Backend API
│   ├── package.json                             # Backend dependencies
│   ├── tsconfig.json                            # TypeScript configuration
│   ├── Dockerfile                               # Backend container image
│   ├── src/
│   │   ├── index.ts                             # Application entry point
│   │   ├── routes/
│   │   │   ├── search.ts                        # /api/search endpoint
│   │   │   ├── mcp.ts                           # /api/mcp/* endpoints
│   │   │   ├── health.ts                        # /api/health endpoint
│   │   │   └── compliance.ts                    # /api/compliance endpoint
│   │   ├── services/
│   │   │   ├── rag_service.ts                   # RAG orchestration
│   │   │   ├── vector_store.ts                  # Weaviate operations
│   │   │   ├── mcp_service.ts                   # MCP server communication
│   │   │   └── llm_service.ts                   # OpenAI integration
│   │   ├── models/
│   │   │   ├── schemas.ts                       # Data validation schemas
│   │   │   └── types.ts                         # TypeScript types
│   │   ├── middleware/
│   │   │   ├── auth.ts                          # JWT authentication
│   │   │   ├── errorHandler.ts                  # Error handling
│   │   │   └── logger.ts                        # Request logging
│   │   ├── utils/
│   │   │   ├── embeddings.ts                    # Embedding utilities
│   │   │   ├── caching.ts                       # Cache layer
│   │   │   └── helpers.ts                       # Helper functions
│   │   └── config/
│   │       └── environment.ts                   # Environment config
│   └── tests/
│       ├── unit/                                # Unit tests
│       └── integration/                         # Integration tests
│
├── mcp-servers/                                 # MCP Server Implementations
│   ├── github-mcp/                              # GitHub MCP Server
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── src/
│   │   │   ├── server.ts                        # Server entry point
│   │   │   ├── handlers.ts                      # Request handlers
│   │   │   └── types.ts                         # Type definitions
│   │   └── mock-data/
│   │       ├── repositories.json                # Sample repos
│   │       ├── readmes.json                     # README content
│   │       └── architectures.json               # Architecture docs
│   │
│   ├── confluence-mcp/                          # Confluence MCP Server
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── src/
│   │   │   ├── server.ts
│   │   │   ├── handlers.ts
│   │   │   └── types.ts
│   │   └── mock-data/
│   │       ├── adrs.json                        # Sample ADRs
│   │       ├── design-docs.json                 # Design documentation
│   │       └── runbooks.json                    # Operational runbooks
│   │
│   ├── jira-mcp/                                # Jira MCP Server
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── src/
│   │   │   ├── server.ts
│   │   │   ├── handlers.ts
│   │   │   └── types.ts
│   │   └── mock-data/
│   │       ├── epics.json                       # Sample epics
│   │       ├── issues.json                      # Sample issues
│   │       └── links.json                       # Issue relationships
│   │
│   └── shared/                                  # Shared MCP utilities
│       ├── mcp-types.ts                         # Common types
│       └── protocol.ts                          # MCP protocol helpers
│
├── data/                                        # Knowledge Base & Sample Data
│   ├── sample-adrs/                             # Architecture Decision Records
│   │   ├── ADR-001-microservices-adoption.md    # Microservices ADR
│   │   ├── ADR-002-kafka-vs-rabbitmq.md         # Message Queue ADR
│   │   ├── ADR-003-*.md                         # Additional ADRs
│   │   └── README.md                            # ADRs documentation
│   │
│   ├── sample-docs/                             # Technical Documentation
│   │   ├── architecture-guidelines.md
│   │   ├── deployment-guide.md
│   │   ├── security-guidelines.md
│   │   └── README.md
│   │
│   ├── architecture-patterns/                   # Reusable Patterns
│   │   ├── lambda-architecture.md
│   │   ├── event-driven-architecture.md
│   │   ├── microservices-patterns.md
│   │   └── README.md
│   │
│   └── embeddings/                              # Pre-computed Vectors
│       ├── pre-computed-vectors.json
│       └── metadata.json
│
├── docs/                                        # Project Documentation
│   ├── README.md                                # Documentation index
│   ├── ARCHITECTURE.md                          # System design & data flow
│   ├── MCP-INTEGRATION.md                       # MCP implementation guide
│   ├── DEMO-SCENARIOS.md                        # Use case demonstrations
│   ├── DEPLOYMENT.md                            # Deployment instructions
│   ├── API.md                                   # API documentation
│   └── TROUBLESHOOTING.md                       # Common issues & solutions
│
├── scripts/                                     # Automation Scripts
│   ├── setup.sh                                 # Project initialization
│   ├── seed-data.sh                             # Database seeding
│   ├── start-dev.sh                             # Development startup
│   ├── build.sh                                 # Build script
│   └── docker-clean.sh                          # Docker cleanup
│
├── .github/                                     # GitHub Configuration
│   └── workflows/
│       ├── ci.yml                               # CI/CD pipeline
│       ├── deploy.yml                           # Deployment workflow
│       └── security-scan.yml                    # Security scanning
│
├── .gitignore                                   # Git ignore rules
├── CONTRIBUTING.md                              # Contribution guidelines
└── CHANGELOG.md                                 # Version history
```

## Technology Stack Summary

### Frontend
- **Framework:** Next.js 14 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** React Query
- **API Client:** Axios
- **Visualization:** Recharts

### Backend
- **Framework:** Express.js
- **Language:** TypeScript
- **RAG:** LangChain
- **Vector DB:** Weaviate
- **Cache:** Redis
- **Database:** PostgreSQL
- **LLM:** OpenAI API (GPT-4)

### Infrastructure
- **Containerization:** Docker
- **Orchestration:** Docker Compose
- **CI/CD:** GitHub Actions
- **Services:** 6 (Frontend, Backend, 3x MCP, Database)

## File Count & Statistics

```
Total Files:     42+
Total Directories: 25+

Breakdown:
├── Configuration Files:    8
├── Documentation:         10
├── TypeScript/JS:         18
├── Sample Data:            5
├── Docker:                 5
├── GitHub Workflows:       2
└── Other:                 20+
```

## Key Features Implemented

✅ **Core Structure**
- Professional folder organization
- Monorepo with workspaces
- Separation of concerns

✅ **Documentation**
- Comprehensive README.md
- Architecture diagrams
- Demo scenarios
- MCP integration guide

✅ **Configuration**
- Docker Compose setup
- Environment templates
- Package.json workspaces

✅ **Infrastructure**
- Frontend Dockerfile
- Backend Dockerfile
- CI/CD pipeline

✅ **Sample Data**
- 2 Sample ADRs
- Mock data structures for MCP servers
- Data schemas

## How to Use This Project

### Initial Setup
```bash
bash scripts/setup.sh
```

### Start Development
```bash
npm run docker:up      # Start all Docker services
npm run dev            # Start all services with hot reload
```

### Seed Data
```bash
npm run seed:data      # Populate vector DB
```

### Access Services
- Frontend: http://localhost:3000
- API: http://localhost:3001
- GitHub MCP: http://localhost:3002
- Confluence MCP: http://localhost:3003
- Jira MCP: http://localhost:3004

## Next Steps

1. **Complete Backend Implementation**
   - Implement routes in src/routes/
   - Implement services in src/services/
   - Add database models

2. **Complete Frontend Implementation**
   - Build React components
   - Implement search interface
   - Add result visualization

3. **Implement MCP Servers**
   - Add real API integrations
   - Implement mock data serving
   - Add error handling

4. **Add More Sample Data**
   - Create additional ADRs (3-5 more)
   - Add design documents
   - Add architecture patterns

5. **Testing**
   - Unit tests for services
   - Integration tests
   - E2E tests

6. **Deployment**
   - Push to GitHub
   - Set up GitHub Actions
   - Deploy to cloud (AWS, GCP, Azure)

## Project Status

🟢 **Phase 1 - Complete**
- Project structure created
- Configuration files set up
- Documentation written
- Docker setup configured

🟡 **Phase 2 - Ready for Development**
- Backend implementation
- Frontend components
- MCP server implementations
- Data seeding

🟠 **Phase 3 - Future**
- Testing & QA
- Performance optimization
- Real MCP integrations
- Production deployment

---

**Created:** December 2024  
**License:** MIT  
**Author:** Faiz  
**Version:** 0.1.0 (POC)
