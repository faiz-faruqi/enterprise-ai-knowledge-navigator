import OpenAI from 'openai';
import { VectorStoreService, SearchResult } from './vector-store.service';

export interface RAGResult {
  answer: string;
  sources: Array<{
    title: string;
    content: string;
    source: string;
    type: string;
    relevance: number;
  }>;
  metadata: {
    documentsFound: number;
    model?: string;
    tokensUsed?: number;
    provider?: string;
  };
}

export class RAGService {
  private openai: OpenAI;
  private vectorStore: VectorStoreService;
  private provider: 'openai' | 'openrouter';

  constructor(vectorStore: VectorStoreService) {
    this.vectorStore = vectorStore;

    const envProvider = process.env.LLM_PROVIDER as string;
    if (envProvider === 'openrouter' || process.env.OPENROUTER_API_KEY) {
      this.provider = 'openrouter';
      if (!process.env.OPENROUTER_API_KEY) {
        throw new Error('OPENROUTER_API_KEY is required when LLM_PROVIDER=openrouter');
      }
      this.openai = new OpenAI({
        apiKey: process.env.OPENROUTER_API_KEY,
        baseURL: 'https://openrouter.ai/api/v1',
        defaultHeaders: {
          'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000',
          'X-Title': 'Enterprise AI Knowledge Navigator',
        },
      });
      console.log('🤖 Using OpenRouter for LLM generation');
    } else {
      this.provider = 'openai';
      if (!process.env.OPENAI_API_KEY) {
        throw new Error('OPENAI_API_KEY is required when LLM_PROVIDER=openai');
      }
      this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      console.log('🤖 Using OpenAI (GPT) for LLM generation');
    }
  }

  async search(query: string): Promise<RAGResult> {
    console.log(`🔍 Searching for: "${query}"`);

    const startSearch = Date.now();
    const documents = await this.vectorStore.search(query, 5);
    const searchTime = Date.now() - startSearch;

    console.log(`📚 Found ${documents.length} documents in ${searchTime}ms`);

    if (documents.length === 0) {
      return {
        answer: 'No relevant documents found in the knowledge base for your query. Please try rephrasing your question or using different keywords.',
        sources: [],
        metadata: { documentsFound: 0 },
      };
    }

    const context = this.buildContext(documents);

    const startGeneration = Date.now();
    const completion = await this.generateResponse(query, context);
    const generationTime = Date.now() - startGeneration;

    console.log(`🤖 Generated response in ${generationTime}ms`);

    const answer = completion.choices[0].message.content || 'Unable to generate response';

    return {
      answer,
      sources: documents.map((doc) => ({
        title: doc.title,
        content: this.truncateContent(doc.content, 200),
        source: doc.source,
        type: doc.type,
        relevance: parseFloat(doc._additional.score),
      })),
      metadata: {
        documentsFound: documents.length,
        model: completion.model,
        tokensUsed: completion.usage?.total_tokens,
      },
    };
  }

  private buildContext(documents: SearchResult[]): string {
    return documents
      .map((doc, i) => {
        return `[Document ${i + 1}] ${doc.title}
Type: ${doc.type.toUpperCase()}
Relevance: ${(parseFloat(doc._additional.score) * 100).toFixed(1)}%

${doc.content}

---`;
      })
      .join('\n\n');
  }

  private async generateResponse(query: string, context: string) {
    const systemPrompt = 'You are an expert enterprise architect assistant. Provide clear, well-structured answers based on the provided documentation. Always cite your sources.';

    const userPrompt = `You are an enterprise architect assistant with deep knowledge of software architecture, design patterns, and best practices. Your role is to help architects make informed decisions based on historical knowledge and documented experiences.

Context Documents from Knowledge Base:
${context}

User Question: ${query}

Instructions:
1. Provide a comprehensive, well-structured answer based on the documents above
2. Reference specific documents using [Document 1], [Document 2], etc.
3. If the documents don't fully answer the question, acknowledge this and provide what information is available
4. Include relevant architectural patterns, lessons learned, and best practices mentioned in the documents
5. Be specific and cite sources for all claims
6. If there are trade-offs or different approaches mentioned, explain them clearly
7. Keep your answer focused and practical

Answer:`;

    const defaultModel = this.provider === 'openrouter'
      ? 'liquid/lfm-2.5-1.2b-instruct:free'
      : 'gpt-4';

    return await this.openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || defaultModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });
  }

  private truncateContent(content: string, maxLength: number): string {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  }
}
