import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { VectorStoreService } from './services/vector-store.service.js';
import { RAGService } from './services/rag.service.js';
import { createSearchRouter } from './routes/search.js';
import { createRecommendationsRouter } from './routes/recommendations.js';
import { createComplianceRouter } from './routes/compliance.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
dotenv.config({ path: path.join(__dirname, '../../.env.local') });
dotenv.config({ path: path.join(__dirname, '../../.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// Services
const vectorStore = new VectorStoreService();
const ragService = new RAGService(vectorStore);

let isVectorStoreReady = false;
vectorStore.initialize()
  .then(() => {
    isVectorStoreReady = true;
    console.log('✅ Vector store ready');
  })
  .catch((error: Error) => {
    console.error('❌ Failed to initialize vector store:', error.message);
    console.error('   Make sure Weaviate is running: docker-compose up -d weaviate');
  });

// Middleware
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:4200',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:4200',
    'http://ekn-frontend:3000',
  ],
  credentials: true,
}));
app.use(express.json());

app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/api/health', async (_req: Request, res: Response) => {
  const vectorDBHealthy = await vectorStore.healthCheck();
  const healthy = vectorDBHealthy && isVectorStoreReady;
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'healthy' : 'unhealthy',
    service: 'backend',
    timestamp: new Date(),
    checks: {
      vectorDB: vectorDBHealthy ? 'connected' : 'disconnected',
      initialized: isVectorStoreReady,
    },
  });
});

// Status
app.get('/api/status', async (_req: Request, res: Response) => {
  const docCount = isVectorStoreReady ? await vectorStore.count() : 0;
  res.json({
    status: 'running',
    service: 'Enterprise Knowledge Navigator Backend',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    vectorDB: {
      status: isVectorStoreReady ? 'ready' : 'initializing',
      documents: docCount,
    },
    features: {
      ragEnabled: isVectorStoreReady,
      llmProvider: process.env.LLM_PROVIDER || 'openai',
    },
  });
});

// Routes
app.use('/api/search', createSearchRouter(ragService, () => isVectorStoreReady));
app.use('/api/recommendations', createRecommendationsRouter());
app.use('/api/compliance-check', createComplianceRouter());

// 404
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 Backend running on port ${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   LLM Provider: ${process.env.LLM_PROVIDER || 'openai'}`);
});
