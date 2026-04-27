import { Router, Request, Response } from 'express';
import { RAGService } from '../services/rag.service';

export function createSearchRouter(ragService: RAGService, isReady: () => boolean): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    const query = req.query.q as string;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        error: 'Query parameter "q" is required',
        example: '/api/search?q=microservices',
      });
    }

    if (!isReady()) {
      return res.status(503).json({
        error: 'Vector database not ready',
        message: 'Please wait for the system to initialize or check if Weaviate is running',
      });
    }

    const startTime = Date.now();
    const result = await ragService.search(query);
    const duration = (Date.now() - startTime) / 1000;

    return res.json({
      id: Date.now(),
      query,
      answer: result.answer,
      sources: result.sources.map((source, index) => ({
        id: `source-${index}`,
        title: source.title,
        content: source.content,
        relevanceScore: source.relevance,
        sourceType:
          source.type === 'adr' ? 'confluence' :
          source.type === 'doc' ? 'github' : 'jira',
        metadata: { type: source.type, source: source.source },
      })),
      generationTime: duration,
      mcpSources: {
        github: result.sources.filter(s => s.type === 'doc').length,
        confluence: result.sources.filter(s => s.type === 'adr').length,
        jira: result.sources.filter(s => s.type === 'pattern').length,
      },
    });
  });

  return router;
}
