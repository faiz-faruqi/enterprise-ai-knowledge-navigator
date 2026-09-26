import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { VectorStoreService, SearchResult } from '../services/vector-store.service';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
dotenv.config({ path: path.join(__dirname, '../../../.env.local') });
dotenv.config({ path: path.join(__dirname, '../../../.env') });

interface TestCase {
  name: string;
  query: string;
  expectedTitleContains: string;
  rationale: string;
}

// Each case is designed to exercise a different part of the keyword <-> vector
// spectrum. Run against alpha=0 (pure BM25), alpha=1 (pure vector, the old
// behavior), and alpha=0.5 (hybrid) to see how the ranking shifts.
const TEST_CASES: TestCase[] = [
  {
    name: 'Exact identifier (keyword should win)',
    query: 'INC-4521',
    expectedTitleContains: 'Incident Runbook',
    rationale:
      'A rare exact-match token like an incident ID carries little semantic ' +
      'meaning on its own, so pure vector search often fails to rank it top. ' +
      'BM25 matches the literal token directly.',
  },
  {
    name: 'Full paraphrase (vector should win)',
    query: 'How do we keep the system responsive when a downstream dependency is slow or unavailable?',
    expectedTitleContains: 'Graceful Degradation',
    rationale:
      'None of these exact words appear verbatim in the target document ' +
      '(it talks about circuit breakers, fallbacks, bulkheads). Only ' +
      'semantic similarity can find it.',
  },
  {
    name: 'Concept + specific product name (hybrid should win)',
    query: 'Resilience4j circuit breaker fallback strategy',
    expectedTitleContains: 'Resilience4j',
    rationale:
      'Combines a specific library name (keyword signal) with a general ' +
      'concept (semantic signal) — a good test of the blended score.',
  },
  {
    name: 'Shared generic keyword, different meaning (precision check)',
    query: 'session timeout configuration for login',
    expectedTitleContains: 'Session Timeout',
    rationale:
      'Shares the word "timeout" with the incident runbook doc, but is ' +
      'about auth session TTLs, not production incidents. Checks that ' +
      'hybrid search does not just chase a shared keyword out of context.',
  },
];

const ALPHAS: { label: string; value: number }[] = [
  { label: 'alpha=0.0 (pure keyword/BM25)', value: 0.0 },
  { label: 'alpha=0.5 (hybrid, default)', value: 0.5 },
  { label: 'alpha=1.0 (pure vector, old behavior)', value: 1.0 },
];

function formatResult(doc: SearchResult, rank: number): string {
  const score = parseFloat(doc._additional.score).toFixed(3);
  return `    ${rank}. [${score}] ${doc.title}`;
}

async function runTestCase(vectorStore: VectorStoreService, testCase: TestCase) {
  console.log(`\n${'='.repeat(70)}`);
  console.log(`Test: ${testCase.name}`);
  console.log(`Query: "${testCase.query}"`);
  console.log(`Why: ${testCase.rationale}`);
  console.log('-'.repeat(70));

  let hybridTopTitle = '';

  for (const { label, value } of ALPHAS) {
    const results = await vectorStore.search(testCase.query, 3, value);
    console.log(`\n  ${label}:`);
    if (results.length === 0) {
      console.log('    (no results)');
    } else {
      results.forEach((doc, i) => console.log(formatResult(doc, i + 1)));
    }

    if (value === 0.5 && results.length > 0) {
      hybridTopTitle = results[0].title;
    }
  }

  const passed = hybridTopTitle.includes(testCase.expectedTitleContains);
  console.log(`\n  Expected top result (hybrid) to contain: "${testCase.expectedTitleContains}"`);
  console.log(`  ${passed ? '✅ PASS' : '❌ FAIL'} — got: "${hybridTopTitle || '(none)'}"`);

  return passed;
}

async function main() {
  console.log('🔬 Hybrid Search Test Harness\n');
  console.log('Make sure Weaviate is running and seeded first:');
  console.log('  docker-compose up -d weaviate');
  console.log('  npm run seed\n');

  const vectorStore = new VectorStoreService();

  try {
    await vectorStore.initialize();
  } catch (error: any) {
    console.error('❌ Failed to connect to vector store:', error.message);
    process.exit(1);
  }

  const count = await vectorStore.count();
  console.log(`📊 Documents in vector DB: ${count}`);
  if (count === 0) {
    console.error('\n⚠️  No documents found. Run `npm run seed` first.');
    process.exit(1);
  }

  const results: boolean[] = [];
  for (const testCase of TEST_CASES) {
    results.push(await runTestCase(vectorStore, testCase));
  }

  const passCount = results.filter(Boolean).length;
  console.log(`\n${'='.repeat(70)}`);
  console.log(`\n📋 Summary: ${passCount}/${results.length} test cases passed\n`);

  process.exit(passCount === results.length ? 0 : 1);
}

main().catch((error) => {
  console.error('\n❌ Test run failed:', error);
  process.exit(1);
});
