/**
 * Test script for Content Pack SSE Streaming Endpoint
 * 
 * Usage:
 *   node test-pack-endpoint.js <brief_id> [pack_id] [audience] [provider]
 * 
 * Example:
 *   node test-pack-endpoint.js brief_123
 *   node test-pack-endpoint.js brief_123 pack-uuid-123 "tech professionals" gemini
 */

const http = require('http');

// Parse command line arguments
const args = process.argv.slice(2);
const brief_id = args[0];
const pack_id = args[1] || null;
const audience = args[2] || null;
const provider = args[3] || 'gemini';

if (!brief_id) {
  console.error('❌ Error: brief_id is required');
  console.log('\nUsage:');
  console.log('  node test-pack-endpoint.js <brief_id> [pack_id] [audience] [provider]');
  console.log('\nExample:');
  console.log('  node test-pack-endpoint.js brief_123');
  console.log('  node test-pack-endpoint.js brief_123 pack-uuid-123 "tech professionals" gemini');
  process.exit(1);
}

// Prepare request body
const requestBody = JSON.stringify({
  brief_id,
  ...(pack_id && { pack_id }),
  ...(audience && { audience }),
  provider,
});

// Create HTTP request
const options = {
  hostname: 'localhost',
  port: 5001, // Backend port
  path: '/api/packs/draft',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(requestBody),
  },
};

console.log('╔═══════════════════════════════════════════════════╗');
console.log('║   🧪 Testing Content Pack SSE Endpoint          ║');
console.log('╚═══════════════════════════════════════════════════╝');
console.log('');
console.log(`📋 Parameters:`);
console.log(`   Brief ID: ${brief_id}`);
if (pack_id) console.log(`   Pack ID: ${pack_id}`);
if (audience) console.log(`   Audience: ${audience}`);
console.log(`   Provider: ${provider}`);
console.log('');
console.log('🔄 Connecting to stream...');
console.log('');

let fullContent = '';
let currentEvent = null;

const req = http.request(options, (res) => {
  // Check status
  if (res.statusCode !== 200) {
    console.error(`❌ Error: HTTP ${res.statusCode}`);
    res.on('data', (chunk) => {
      console.error(chunk.toString());
    });
    return;
  }

  console.log(`✅ Connected (HTTP ${res.statusCode})`);
  console.log('📡 Waiting for SSE events...');
  console.log('');

  let buffer = '';

  res.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop() || ''; // Keep incomplete line in buffer

    for (const line of lines) {
      if (line.startsWith('event: ')) {
        currentEvent = line.replace('event: ', '').trim();
      } else if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.replace('data: ', ''));

          switch (currentEvent) {
            case 'connected':
              console.log('✅ Event: Connected');
              console.log(`   ${data.message}`);
              break;

            case 'pack_created':
              console.log('✅ Event: Pack Created');
              console.log(`   Pack ID: ${data.pack_id}`);
              break;

            case 'pack_found':
              console.log('ℹ️  Event: Pack Found');
              console.log(`   Pack ID: ${data.pack_id}`);
              break;

            case 'generation_started':
              console.log('🚀 Event: Generation Started');
              console.log(`   ${data.message}`);
              console.log(`   Brief Title: ${data.brief_title}`);
              console.log('');
              console.log('📝 Streaming content...');
              process.stdout.write('   ');
              break;

            case 'chunk':
              // Stream content
              fullContent += data.content;
              process.stdout.write(data.content);
              
              // Show word count every 50 words
              const wordCount = data.word_count;
              if (wordCount % 50 === 0) {
                process.stdout.write(`\n   [${wordCount} words] `);
              }
              break;

            case 'generation_complete':
              console.log('\n');
              console.log('✅ Event: Generation Complete');
              console.log(`   Pack ID: ${data.pack_id}`);
              console.log(`   Word Count: ${data.word_count}`);
              console.log(`   Provider: ${data.provider}`);
              console.log(`   Model: ${data.model}`);
              console.log(`   Duration: ${data.duration}ms`);
              if (data.usage) {
                console.log(`   Tokens: ${data.usage.totalTokens || 'N/A'}`);
              }
              break;

            case 'done':
              console.log('');
              console.log('✅ Event: Done');
              console.log(`   ${data.message}`);
              console.log('');
              console.log('╔═══════════════════════════════════════════════════╗');
              console.log('║   🎉 Stream Complete!                            ║');
              console.log('╚═══════════════════════════════════════════════════╝');
              console.log('');
              console.log(`📊 Summary:`);
              console.log(`   Total Content Length: ${fullContent.length} characters`);
              console.log(`   Total Words: ${fullContent.trim().split(/\s+/).length}`);
              console.log('');
              break;

            case 'error':
              console.log('\n');
              console.error('❌ Event: Error');
              console.error(`   ${data.error}`);
              break;
          }
        } catch (error) {
          console.error('❌ Error parsing JSON:', error.message);
          console.error('   Data:', line);
        }
      }
    }
  });

  res.on('end', () => {
    console.log('');
    console.log('🔌 Connection closed');
  });

  res.on('error', (error) => {
    console.error('❌ Stream error:', error.message);
  });
});

req.on('error', (error) => {
  console.error('❌ Request error:', error.message);
  console.log('');
  console.log('💡 Make sure:');
  console.log('   1. Backend server is running on port 5001');
  console.log('   2. Brief ID exists in database');
  console.log('   3. Network connection is stable');
});

// Send request
req.write(requestBody);
req.end();

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Interrupted by user');
  req.destroy();
  process.exit(0);
});




