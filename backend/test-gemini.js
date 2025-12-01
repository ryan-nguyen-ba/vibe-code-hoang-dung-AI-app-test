const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI('AIzaSyB0yyoTj8VWE5MNTyaj9ELQctgq9D2cRI8');

async function testGemini() {
  try {
    console.log('🔍 Testing Gemini API - First check available models...');
    
    // Try with version without beta
    const fetch = require('node-fetch');
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1/models?key=AIzaSyB0yyoTj8VWE5MNTyaj9ELQctgq9D2cRI8'
    );
    const data = await response.json();
    
    if (data.error) {
      console.error('❌ API Key Error:', data.error);
      return;
    }
    
    console.log('✅ Available models:');
    data.models?.forEach(m => console.log('  -', m.name));
    
    // Try generating with first available model
    if (data.models && data.models.length > 0) {
      const modelName = data.models[0].name.replace('models/', '');
      console.log('\n🔍 Testing with model:', modelName);
      
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent('Viết 1 tweet ngắn về AI (max 280 ký tự)');
      const tweet = (await result.response).text();
      
      console.log('✅ SUCCESS! Generated tweet:');
      console.log('📝', tweet);
      console.log('📊 Length:', tweet.length, 'characters');
    }
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    if (error.response) {
      console.error('📄 Full error:', error);
    }
  }
}

testGemini();

