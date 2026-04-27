import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { createLogger } from './logger';

dotenv.config();

const app = express();
const logger = createLogger('github-mcp');
const PORT = process.env.PORT || 3002;

// Middleware
app.use(express.json());

// Mock GitHub repositories data
const mockRepositories = [
  {
    id: 1,
    name: 'enterprise-architecture',
    description: 'Enterprise architecture patterns and best practices',
    url: 'https://github.com/company/enterprise-architecture',
    language: 'TypeScript',
    stars: 245,
    lastUpdated: new Date('2024-12-15'),
  },
  {
    id: 2,
    name: 'microservices-patterns',
    description: 'Microservices implementation patterns',
    url: 'https://github.com/company/microservices-patterns',
    language: 'Java',
    stars: 342,
    lastUpdated: new Date('2024-12-10'),
  },
  {
    id: 3,
    name: 'kubernetes-deployments',
    description: 'Kubernetes deployment configurations',
    url: 'https://github.com/company/kubernetes-deployments',
    language: 'YAML',
    stars: 189,
    lastUpdated: new Date('2024-12-12'),
  },
];

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  logger.info('Health check requested');
  res.json({ status: 'healthy', service: 'github-mcp' });
});

// Get all repositories
app.get('/api/repositories', (req: Request, res: Response) => {
  logger.info('GET /api/repositories');
  res.json({ data: mockRepositories, count: mockRepositories.length });
});

// Search repositories
app.get('/api/repositories/search', (req: Request, res: Response) => {
  const query = req.query.q as string;
  logger.info(`Searching repositories for: ${query}`);
  
  const filtered = mockRepositories.filter(
    (repo) =>
      repo.name.toLowerCase().includes(query?.toLowerCase() || '') ||
      repo.description.toLowerCase().includes(query?.toLowerCase() || '')
  );
  
  res.json({ data: filtered, count: filtered.length });
});

// Get repository by ID
app.get('/api/repositories/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  logger.info(`GET /api/repositories/${id}`);
  
  const repo = mockRepositories.find((r) => r.id === id);
  if (!repo) {
    return res.status(404).json({ error: 'Repository not found' });
  }
  
  res.json({ data: repo });
});

// Get repository content (mock)
app.get('/api/repositories/:id/content', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const path = (req.query.path as string) || 'README.md';
  logger.info(`GET /api/repositories/${id}/content?path=${path}`);
  
  res.json({
    data: {
      path,
      content: 'Mock repository content for ' + path,
      type: 'file',
    },
  });
});

// Get repository branches
app.get('/api/repositories/:id/branches', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  logger.info(`GET /api/repositories/${id}/branches`);
  
  res.json({
    data: [
      { name: 'main', protected: true },
      { name: 'develop', protected: false },
      { name: 'feature/architecture', protected: false },
    ],
  });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: Function) => {
  logger.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
app.listen(PORT, () => {
  logger.info(`GitHub MCP Server running on port ${PORT}`);
});
