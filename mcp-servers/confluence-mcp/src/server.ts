import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { createLogger } from './logger';

dotenv.config();

const app = express();
const logger = createLogger('confluence-mcp');
const PORT = process.env.PORT || 3003;

// Middleware
app.use(express.json());

// Mock Confluence pages data
const mockPages = [
  {
    id: 1,
    title: 'Architecture Decision Records',
    space: 'ARCH',
    content: 'Central repository for all architecture decision records',
    author: 'Enterprise Architects',
    created: new Date('2024-01-15'),
    modified: new Date('2024-12-15'),
    url: 'https://confluence.company.com/display/ARCH/ADRs',
  },
  {
    id: 2,
    title: 'Microservices Best Practices',
    space: 'ARCH',
    content: 'Guidelines and best practices for microservices architecture',
    author: 'Architecture Team',
    created: new Date('2024-02-10'),
    modified: new Date('2024-12-10'),
    url: 'https://confluence.company.com/display/ARCH/Microservices',
  },
  {
    id: 3,
    title: 'Security Standards & Compliance',
    space: 'SECURITY',
    content: 'Enterprise security standards and compliance requirements',
    author: 'Security Team',
    created: new Date('2024-01-01'),
    modified: new Date('2024-12-12'),
    url: 'https://confluence.company.com/display/SECURITY/Standards',
  },
];

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  logger.info('Health check requested');
  res.json({ status: 'healthy', service: 'confluence-mcp' });
});

// Get all pages
app.get('/api/pages', (req: Request, res: Response) => {
  logger.info('GET /api/pages');
  res.json({ data: mockPages, count: mockPages.length });
});

// Search pages
app.get('/api/pages/search', (req: Request, res: Response) => {
  const query = req.query.q as string;
  logger.info(`Searching pages for: ${query}`);
  
  const filtered = mockPages.filter(
    (page) =>
      page.title.toLowerCase().includes(query?.toLowerCase() || '') ||
      page.content.toLowerCase().includes(query?.toLowerCase() || '')
  );
  
  res.json({ data: filtered, count: filtered.length });
});

// Get page by ID
app.get('/api/pages/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  logger.info(`GET /api/pages/${id}`);
  
  const page = mockPages.find((p) => p.id === id);
  if (!page) {
    return res.status(404).json({ error: 'Page not found' });
  }
  
  res.json({ data: page });
});

// Get pages by space
app.get('/api/spaces/:space/pages', (req: Request, res: Response) => {
  const space = req.params.space.toUpperCase();
  logger.info(`GET /api/spaces/${space}/pages`);
  
  const filtered = mockPages.filter((p) => p.space === space);
  res.json({ data: filtered, count: filtered.length });
});

// Get page content
app.get('/api/pages/:id/content', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  logger.info(`GET /api/pages/${id}/content`);
  
  const page = mockPages.find((p) => p.id === id);
  if (!page) {
    return res.status(404).json({ error: 'Page not found' });
  }
  
  res.json({
    data: {
      id,
      title: page.title,
      content: page.content,
      html: `<h1>${page.title}</h1><p>${page.content}</p>`,
    },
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
  logger.info(`Confluence MCP Server running on port ${PORT}`);
});
