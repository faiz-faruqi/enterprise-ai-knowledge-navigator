import { Router, Request, Response } from 'express';

const PATTERNS = [
  {
    id: 1,
    pattern: 'CQRS',
    useCase: 'Real-time analytics and high-read workloads',
    confidence: 0.92,
    projects: ['Project Alpha', 'Project Gamma'],
    description:
      'Command Query Responsibility Segregation separates read and write models, enabling independent scaling and optimised query paths.',
    keywords: ['cqrs', 'analytics', 'read', 'write', 'query', 'realtime', 'real-time'],
  },
  {
    id: 2,
    pattern: 'Event Sourcing',
    useCase: 'Audit trail management and temporal queries',
    confidence: 0.88,
    projects: ['Project Beta'],
    description:
      'Stores state changes as an immutable sequence of events, providing a complete audit log and enabling event replay.',
    keywords: ['event sourcing', 'audit', 'history', 'temporal', 'immutable', 'log'],
  },
  {
    id: 3,
    pattern: 'Saga',
    useCase: 'Distributed transactions across microservices',
    confidence: 0.84,
    projects: ['Project Delta', 'Project Epsilon'],
    description:
      'Manages distributed transactions by breaking them into a series of local transactions with compensating actions on failure.',
    keywords: ['saga', 'transaction', 'distributed', 'microservice', 'compensation', 'rollback'],
  },
  {
    id: 4,
    pattern: 'API Gateway',
    useCase: 'Unified entry point for microservices',
    confidence: 0.90,
    projects: ['Project Alpha', 'Project Beta', 'Project Zeta'],
    description:
      'Provides a single entry point for all client requests, handling cross-cutting concerns like auth, rate limiting, and routing.',
    keywords: ['api gateway', 'gateway', 'microservice', 'routing', 'rate limit', 'auth'],
  },
  {
    id: 5,
    pattern: 'Circuit Breaker',
    useCase: 'Fault tolerance in distributed systems',
    confidence: 0.87,
    projects: ['Project Beta', 'Project Delta'],
    description:
      'Prevents cascading failures by detecting service outages and short-circuiting calls to failing dependencies.',
    keywords: ['circuit breaker', 'fault tolerance', 'resilience', 'fallback', 'retry'],
  },
  {
    id: 6,
    pattern: 'Strangler Fig',
    useCase: 'Incremental legacy system migration',
    confidence: 0.82,
    projects: ['Project Eta'],
    description:
      'Incrementally replaces legacy system functionality by routing traffic to new services as they are built.',
    keywords: ['strangler', 'migration', 'legacy', 'monolith', 'incremental', 'refactor'],
  },
];

export function createRecommendationsRouter(): Router {
  const router = Router();

  router.get('/', (req: Request, res: Response) => {
    const query = (req.query.q as string || '').toLowerCase().trim();

    const results = query
      ? PATTERNS.filter(p =>
          p.pattern.toLowerCase().includes(query) ||
          p.useCase.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.keywords.some(k => k.includes(query) || query.includes(k))
        )
      : PATTERNS;

    res.json({ query, recommendations: results, count: results.length });
  });

  return router;
}
