const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key-here',
});

async function testAPI() {
  try {
    console.log('🔍 Testing OpenAI API...');
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: "Say 'API works!'" }],
      max_tokens: 10,
    });
    console.log('✅ SUCCESS! API Response:', response.choices[0].message.content);
    console.log('💰 Usage:', response.usage);
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    if (error.response) {
      console.error('📄 Full error:', JSON.stringify(error.response.data, null, 2));
    }
    if (error.code === 'insufficient_quota') {
      console.error('\n💡 Giải pháp:');
      console.error('1. Check billing: https://platform.openai.com/account/billing');
      console.error('2. Check usage: https://platform.openai.com/account/usage');
      console.error('3. Nếu free tier → cần add payment method');
    }
  }
}

testAPI();







