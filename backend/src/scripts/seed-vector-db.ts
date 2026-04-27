import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { VectorStoreService } from '../services/vector-store.service';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from multiple possible locations
dotenv.config(); // Try .env in backend directory
dotenv.config({ path: path.join(__dirname, '../../../.env.local') }); // Try .env.local in project root
dotenv.config({ path: path.join(__dirname, '../../../.env') }); // Try .env in project root

interface FileInfo {
  path: string;
  name: string;
  type: 'adr' | 'doc' | 'pattern';
}

async function readMarkdownFiles(baseDir: string): Promise<FileInfo[]> {
  const files: FileInfo[] = [];

  function scanDir(currentDir: string, type: 'adr' | 'doc' | 'pattern') {
    if (!fs.existsSync(currentDir)) {
      console.log(`⚠️  Directory not found: ${currentDir}`);
      return;
    }

    const items = fs.readdirSync(currentDir);

    for (const item of items) {
      const fullPath = path.join(currentDir, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        scanDir(fullPath, type);
      } else if (item.endsWith('.md')) {
        files.push({
          path: fullPath,
          name: item.replace('.md', ''),
          type,
        });
      }
    }
  }

  // Scan different directories
  const dataDir = path.join(baseDir, 'data');
  
  console.log(`📂 Scanning data directory: ${dataDir}\n`);
  
  if (fs.existsSync(path.join(dataDir, 'sample-adrs'))) {
    scanDir(path.join(dataDir, 'sample-adrs'), 'adr');
  }
  
  if (fs.existsSync(path.join(dataDir, 'sample-docs'))) {
    scanDir(path.join(dataDir, 'sample-docs'), 'doc');
  }
  
  if (fs.existsSync(path.join(dataDir, 'architecture-patterns'))) {
    scanDir(path.join(dataDir, 'architecture-patterns'), 'pattern');
  }

  return files;
}

function extractMetadata(content: string) {
  const lines = content.split('\n');
  
  // Extract title (first # heading)
  const titleLine = lines.find(l => l.trim().startsWith('# '));
  const title = titleLine ? titleLine.replace(/^#\s+/, '').trim() : 'Untitled';
  
  // Extract tags from content
  const tags: string[] = [];
  
  // Look for tags in various formats
  const tagPatterns = [
    /\*\*Tags?:\*\*\s*(.+)/i,
    /Tags?:\s*(.+)/i,
    /#(\w+)/g, // hashtags
  ];
  
  for (const pattern of tagPatterns) {
    const matches = content.match(pattern);
    if (matches) {
      if (pattern.global) {
        // For hashtag pattern
        const hashtagMatches = content.matchAll(pattern);
        for (const match of hashtagMatches) {
          if (match[1]) tags.push(match[1]);
        }
      } else {
        // For other patterns
        const tagString = matches[1];
        tags.push(...tagString.split(/[,;]/).map(t => t.trim()).filter(t => t));
      }
    }
  }

  // Extract common architecture terms as implicit tags
  const architectureTerms = [
    'microservices', 'monolith', 'kafka', 'rabbitmq', 'kubernetes',
    'docker', 'aws', 'azure', 'gcp', 'serverless', 'lambda',
    'api gateway', 'load balancer', 'database', 'cache', 'redis',
    'postgresql', 'mongodb', 'security', 'authentication', 'authorization'
  ];

  const contentLower = content.toLowerCase();
  for (const term of architectureTerms) {
    if (contentLower.includes(term) && !tags.includes(term)) {
      tags.push(term);
    }
  }

  return { title, tags: [...new Set(tags)] }; // Remove duplicates
}

async function seedVectorDB() {
  console.log('🌱 Starting vector database seeding...\n');
  console.log('=' .repeat(60));
  console.log('\n');

  const vectorStore = new VectorStoreService();
  
  try {
    await vectorStore.initialize();
  } catch (error: any) {
    console.error('❌ Failed to initialize vector store:', error.message);
    console.error('\n💡 Make sure Weaviate is running:');
    console.error('   docker-compose up -d weaviate');
    process.exit(1);
  }

  // Check current document count
  const currentCount = await vectorStore.count();
  console.log(`📊 Current documents in vector DB: ${currentCount}\n`);

  if (currentCount > 0) {
    console.log('⚠️  Vector database already contains documents.');
    console.log('   This will add new documents without removing existing ones.\n');
  }

  // Find project root (go up from backend/src/scripts)
  const projectRoot = path.join(__dirname, '../../..');
  
  // Read all markdown files
  const files = await readMarkdownFiles(projectRoot);
  
  if (files.length === 0) {
    console.log('⚠️  No markdown files found!');
    console.log('\n💡 Expected directory structure:');
    console.log('   data/');
    console.log('   ├── sample-adrs/');
    console.log('   ├── sample-docs/');
    console.log('   └── architecture-patterns/');
    console.log('\n   Make sure you have .md files in these directories.');
    process.exit(1);
  }

  console.log(`📚 Found ${files.length} documents to process\n`);
  console.log('=' .repeat(60));
  console.log('\n');

  // Process each file
  let processed = 0;
  let failed = 0;

  for (const file of files) {
    try {
      const content = fs.readFileSync(file.path, 'utf-8');
      const { title, tags } = extractMetadata(content);

      await vectorStore.addDocument({
        title,
        content,
        source: file.path,
        type: file.type,
        tags,
      });

      processed++;
      const progress = `[${processed}/${files.length}]`;
      const typeLabel = file.type.toUpperCase().padEnd(7);
      console.log(`✓ ${progress} ${typeLabel} ${title}`);
      
      if (tags.length > 0) {
        console.log(`  └─ Tags: ${tags.slice(0, 5).join(', ')}${tags.length > 5 ? '...' : ''}`);
      }
    } catch (error: any) {
      failed++;
      console.error(`✗ Failed to process ${file.name}:`, error.message);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n🎉 Seeding complete!\n');
  console.log(`   ✓ Successfully processed: ${processed}/${files.length}`);
  if (failed > 0) {
    console.log(`   ✗ Failed: ${failed}`);
  }
  
  const finalCount = await vectorStore.count();
  console.log(`   📊 Total documents in DB: ${finalCount}`);
  console.log('\n' + '='.repeat(60));
  console.log('\n✅ Vector database is ready for queries!\n');
}

// Run if called directly (ES module compatible)
const isMainModule = import.meta.url === `file://${process.argv[1]}`;

if (isMainModule) {
  seedVectorDB()
    .then(() => {
      console.log('👋 Exiting...\n');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n❌ Seeding failed:', error);
      console.error('\nStack trace:', error.stack);
      process.exit(1);
    });
}

export { seedVectorDB };
