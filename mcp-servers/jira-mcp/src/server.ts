import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { createLogger } from './logger';

dotenv.config();

const app = express();
const logger = createLogger('jira-mcp');
const PORT = process.env.PORT || 3004;

// Middleware
app.use(express.json());

// Mock Jira issues/epics data
const mockIssues = [
  {
    id: 'ARCH-001',
    summary: 'Implement microservices architecture',
    type: 'Epic',
    status: 'In Progress',
    assignee: 'John Doe',
    created: new Date('2024-01-15'),
    updated: new Date('2024-12-15'),
    priority: 'High',
    description: 'Define and implement microservices architecture for enterprise platform',
  },
  {
    id: 'ARCH-002',
    summary: 'Design API gateway solution',
    type: 'Story',
    status: 'Done',
    assignee: 'Jane Smith',
    created: new Date('2024-02-10'),
    updated: new Date('2024-12-10'),
    priority: 'High',
    description: 'Design and implement API gateway for microservices',
  },
  {
    id: 'SEC-045',
    summary: 'Security compliance audit',
    type: 'Epic',
    status: 'In Progress',
    assignee: 'Security Team',
    created: new Date('2024-01-01'),
    updated: new Date('2024-12-12'),
    priority: 'Critical',
    description: 'Conduct comprehensive security compliance audit',
  },
];

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  logger.info('Health check requested');
  res.json({ status: 'healthy', service: 'jira-mcp' });
});

// Get all issues
app.get('/api/issues', (req: Request, res: Response) => {
  logger.info('GET /api/issues');
  res.json({ data: mockIssues, count: mockIssues.length });
});

// Search issues
app.get('/api/issues/search', (req: Request, res: Response) => {
  const query = req.query.q as string;
  logger.info(`Searching issues for: ${query}`);
  
  const filtered = mockIssues.filter(
    (issue) =>
      issue.summary.toLowerCase().includes(query?.toLowerCase() || '') ||
      issue.description.toLowerCase().includes(query?.toLowerCase() || '')
  );
  
  res.json({ data: filtered, count: filtered.length });
});

// Get issue by ID
app.get('/api/issues/:id', (req: Request, res: Response) => {
  const id = req.params.id.toUpperCase();
  logger.info(`GET /api/issues/${id}`);
  
  const issue = mockIssues.find((i) => i.id === id);
  if (!issue) {
    return res.status(404).json({ error: 'Issue not found' });
  }
  
  res.json({ data: issue });
});

// Get issues by project
app.get('/api/projects/:project/issues', (req: Request, res: Response) => {
  const project = req.params.project.toUpperCase();
  logger.info(`GET /api/projects/${project}/issues`);
  
  const filtered = mockIssues.filter((i) => i.id.startsWith(project));
  res.json({ data: filtered, count: filtered.length });
});

// Get epics
app.get('/api/epics', (req: Request, res: Response) => {
  logger.info('GET /api/epics');
  
  const epics = mockIssues.filter((i) => i.type === 'Epic');
  res.json({ data: epics, count: epics.length });
});

// Get issue details
app.get('/api/issues/:id/details', (req: Request, res: Response) => {
  const id = req.params.id.toUpperCase();
  logger.info(`GET /api/issues/${id}/details`);
  
  const issue = mockIssues.find((i) => i.id === id);
  if (!issue) {
    return res.status(404).json({ error: 'Issue not found' });
  }
  
  res.json({
    data: {
      ...issue,
      changelog: [
        { author: 'John Doe', changed: 'Status', from: 'To Do', to: 'In Progress', date: new Date('2024-12-10') },
      ],
      linkedIssues: [],
      subtasks: [],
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
  logger.info(`Jira MCP Server running on port ${PORT}`);
});
