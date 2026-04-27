import { pipeline, env } from '@xenova/transformers';

// Cache model in /tmp so it persists across runs inside Docker
env.cacheDir = '/tmp/xenova-cache';

type FeatureExtractionPipeline = Awaited<ReturnType<typeof pipeline<'feature-extraction'>>>;
let embedder: FeatureExtractionPipeline | null = null;

async function getEmbedder(): Promise<FeatureExtractionPipeline> {
  if (!embedder) {
    console.log('📥 Loading embedding model (first run downloads ~23MB)...');
    embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    console.log('✅ Embedding model ready');
  }
  return embedder;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const model = await getEmbedder();
  const output = await model(text.slice(0, 2000), { pooling: 'mean', normalize: true });
  return Array.from(output.data) as number[];
}
