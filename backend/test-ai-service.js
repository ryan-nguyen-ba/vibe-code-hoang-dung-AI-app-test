/**
 * Test script cho AI Service
 * Chạy: node test-ai-service.js
 */

require('dotenv').config();
const aiService = require('./src/services/aiService');

async function testAIService() {
  console.log('\n🚀 Testing AI Service\n');
  console.log('=' .repeat(60));

  // 1. Check available providers
  console.log('\n📋 Available Providers:');
  const providers = aiService.getAvailableProviders();
  console.log(providers.length > 0 ? providers : '❌ No providers configured!');
  
  if (providers.length === 0) {
    console.log('\n⚠️  Please configure at least one API key in .env file:');
    console.log('   - OPENAI_API_KEY');
    console.log('   - GEMINI_API_KEY');
    console.log('   - ANTHROPIC_API_KEY');
    console.log('   - DEEPSEEK_API_KEY');
    return;
  }

  console.log('\n' + '='.repeat(60));

  // 2. Test với prompt đơn giản
  const testPrompt = 'Viết 1 tweet về AI và công nghệ (max 280 ký tự), tone casual và thân thiện';

  for (const provider of providers) {
    try {
      console.log(`\n🧪 Testing ${provider.toUpperCase()}...`);
      console.log('-'.repeat(60));

      const result = await aiService.generate({
        prompt: testPrompt,
        provider: provider,
        temperature: 0.7,
      });

      console.log(`\n✅ Success!`);
      console.log(`📝 Generated Content:`);
      console.log(`   ${result.content}`);
      console.log(`\n📊 Metadata:`);
      console.log(`   - Model: ${result.model}`);
      console.log(`   - Duration: ${result.duration}ms`);
      console.log(`   - Tokens: ${result.usage.totalTokens}`);
      console.log(`   - Length: ${result.content.length} characters`);

    } catch (error) {
      console.log(`\n❌ Error with ${provider}:`);
      console.log(`   ${error.message}`);
    }

    console.log('-'.repeat(60));
  }

  // 3. Test với các temperature khác nhau
  console.log('\n🌡️  Testing Different Temperatures (with first available provider)...');
  console.log('='.repeat(60));

  const firstProvider = providers[0];
  const temperatures = [0.1, 0.5, 0.9];

  for (const temp of temperatures) {
    try {
      console.log(`\n🔥 Temperature: ${temp}`);
      const result = await aiService.generate({
        prompt: 'Say a creative hello in 10 words',
        provider: firstProvider,
        temperature: temp,
      });
      console.log(`   Result: ${result.content}`);
    } catch (error) {
      console.log(`   Error: ${error.message}`);
    }
  }

  // 4. Health check
  console.log('\n\n🏥 Running Health Check...');
  console.log('='.repeat(60));

  const healthResults = await aiService.healthCheck();
  
  for (const [provider, result] of Object.entries(healthResults)) {
    console.log(`\n${provider.toUpperCase()}:`);
    console.log(`   Status: ${result.status}`);
    if (result.status === 'OK') {
      console.log(`   Response: ${result.response}`);
    } else {
      console.log(`   Error: ${result.error}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('✨ Testing Complete!');
}

// Run tests
testAIService().catch(error => {
  console.error('\n💥 Unexpected error:', error);
  process.exit(1);
});









