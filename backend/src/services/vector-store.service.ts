import weaviate, { WeaviateClient } from 'weaviate-ts-client';
import { generateEmbedding } from './embedding.service.js';

export interface Document {
  title: string;
  content: string;
  source: string;
  type: 'adr' | 'doc' | 'pattern';
  tags?: string[];
}

export interface SearchResult extends Document {
  _additional: {
    certainty: number;
  };
}

export class VectorStoreService {
  private client: WeaviateClient | null = null;
  private className = 'Document';
  private initialized = false;

  async initialize() {
    if (this.initialized) return;

    const weaviateUrl = process.env.WEAVIATE_URL || 'localhost:8080';
    console.log(`🔌 Connecting to Weaviate at ${weaviateUrl}...`);

    this.client = weaviate.client({
      scheme: 'http',
      host: weaviateUrl,
    });

    await this.ensureSchema();
    this.initialized = true;
    console.log('✅ Vector store initialized');
  }

  private async ensureSchema() {
    if (!this.client) throw new Error('Client not initialized');

    try {
      await this.client.schema.classGetter().withClassName(this.className).do();
      console.log(`📋 Schema "${this.className}" already exists`);
    } catch {
      console.log(`📋 Creating schema "${this.className}"...`);

      await this.client.schema
        .classCreator()
        .withClass({
          class: this.className,
          vectorizer: 'none',
          properties: [
            { name: 'title', dataType: ['string'] },
            { name: 'content', dataType: ['text'] },
            { name: 'source', dataType: ['string'] },
            { name: 'type', dataType: ['string'] },
            { name: 'tags', dataType: ['string[]'] },
          ],
        })
        .do();

      console.log('✅ Schema created successfully');
    }
  }

  async addDocument(doc: Document): Promise<void> {
    if (!this.client) throw new Error('Client not initialized');

    const vector = await generateEmbedding(`${doc.title} ${doc.content}`);

    await this.client.data
      .creator()
      .withClassName(this.className)
      .withProperties(doc as unknown as { [key: string]: unknown })
      .withVector(vector)
      .do();
  }

  async search(query: string, limit: number = 5): Promise<SearchResult[]> {
    if (!this.client) throw new Error('Client not initialized');

    const vector = await generateEmbedding(query);

    const result = await this.client.graphql
      .get()
      .withClassName(this.className)
      .withNearVector({ vector, certainty: 0.5 })
      .withLimit(limit)
      .withFields('title content source type tags _additional { certainty }')
      .do();

    return (result.data.Get[this.className] || []) as SearchResult[];
  }

  async count(): Promise<number> {
    if (!this.client) throw new Error('Client not initialized');

    const result = await this.client.graphql
      .aggregate()
      .withClassName(this.className)
      .withFields('meta { count }')
      .do();

    return result.data.Aggregate[this.className]?.[0]?.meta?.count || 0;
  }

  async deleteAll(): Promise<void> {
    if (!this.client) throw new Error('Client not initialized');

    console.log('🗑️  Deleting all documents...');
    await this.client.schema.classDeleter().withClassName(this.className).do();
    await this.ensureSchema();
    console.log('✅ All documents deleted');
  }

  async healthCheck(): Promise<boolean> {
    try {
      if (!this.client) return false;
      await this.client.misc.metaGetter().do();
      return true;
    } catch {
      return false;
    }
  }
}
