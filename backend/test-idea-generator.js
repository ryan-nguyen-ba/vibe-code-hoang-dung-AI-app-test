/**
 * Test script for Idea Generator with Validation
 * Test validation, retry logic, và emoji removal
 */

require('dotenv').config();
const { generateContentIdeas } = require('./src/services/ideaGeneratorService');

async function testIdeaGenerator() {
  console.log('\n🧪 Testing Idea Generator with Validation\n');
  console.log('='.repeat(70));

  // Test 1: Generate 5 ideas
  console.log('\n📝 Test 1: Generate 5 Ideas');
  console.log('-'.repeat(70));

  try {
    const result = await generateContentIdeas(
      'Sinh viên đại học',
      'Công nghệ & AI',
      5,
      'gemini'
    );

    console.log(`\n✅ Success!`);
    console.log(`📊 Metadata:`);
    console.log(`   - Requested: ${result.metadata.requestedCount} ideas`);
    console.log(`   - Generated: ${result.metadata.count} ideas`);
    console.log(`   - Provider: ${result.metadata.provider}`);
    console.log(`   - Model: ${result.metadata.model}`);
    console.log(`   - Attempts: ${result.metadata.attempts}`);

    console.log(`\n📋 Generated Ideas:\n`);
    result.ideas.forEach((idea, index) => {
      console.log(`${index + 1}. ${idea.title}`);
      console.log(`   📝 Description: ${idea.description.substring(0, 80)}...`);
      console.log(`   💭 Rationale: ${idea.content.substring(0, 80)}...`);
      console.log(`   🏷️  Tags: ${idea.tags.join(', ')}`);
      
      // Check for emojis
      const hasEmoji = /[\u{1F300}-\u{1F9FF}]/u.test(idea.title + idea.description + idea.content);
      if (hasEmoji) {
        console.log(`   ⚠️  WARNING: Still contains emoji!`);
      } else {
        console.log(`   ✅ No emojis - Clean!`);
      }
      console.log('');
    });

    // Validation check
    console.log('✅ VALIDATION CHECKS:');
    console.log(`   - Count matches: ${result.ideas.length === 5 ? '✅' : '❌'}`);
    console.log(`   - All have title: ${result.ideas.every(i => i.title) ? '✅' : '❌'}`);
    console.log(`   - All have description: ${result.ideas.every(i => i.description) ? '✅' : '❌'}`);
    console.log(`   - All have content: ${result.ideas.every(i => i.content) ? '✅' : '❌'}`);

  } catch (error) {
    console.error('❌ Test 1 Failed:', error.message);
  }

  console.log('\n' + '='.repeat(70));
  
  // Test 2: Generate 10 ideas
  console.log('\n📝 Test 2: Generate 10 Ideas (Full Test)');
  console.log('-'.repeat(70));

  try {
    const result = await generateContentIdeas(
      'Doanh nghiệp vừa và nhỏ',
      'Marketing & Quảng cáo',
      10,
      'gemini'
    );

    console.log(`\n✅ Success!`);
    console.log(`📊 Generated: ${result.metadata.count}/${result.metadata.requestedCount} ideas`);
    console.log(`🔄 Attempts: ${result.metadata.attempts}`);
    
    // Quick validation
    const allValid = result.ideas.every(idea => 
      idea.title && idea.description && idea.content
    );
    
    console.log(`\n✅ Validation: ${allValid ? 'PASSED' : 'FAILED'}`);
    
    if (allValid) {
      console.log('🎉 All ideas have required fields!');
    }

  } catch (error) {
    console.error('❌ Test 2 Failed:', error.message);
  }

  console.log('\n' + '='.repeat(70));
  console.log('✨ Testing Complete!\n');
}

// Run tests
testIdeaGenerator().catch(error => {
  console.error('\n💥 Unexpected error:', error);
  process.exit(1);
});









