const { GoogleGenerativeAI } = require('@google/generative-ai');

const API_KEY = 'AIzaSyB0yyoTj8VWE5MNTyaj9ELQctgq9D2cRI8';
const genAI = new GoogleGenerativeAI(API_KEY);

const modelsToTry = [
  'gemini-2.0-flash-exp',
  'gemini-1.5-pro',
  'gemini-1.5-flash',
  'gemini-pro',
  'models/gemini-pro',
  'models/gemini-1.5-flash'
];

async function testModels() {
  console.log('🔍 Testing Gemini API with different model names...\n');
  
  for (const modelName of modelsToTry) {
    try {
      console.log(`Testing: ${modelName}...`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent('Say "Hello from Gemini!"');
      const response = await result.response;
      const text = response.text();
      
      console.log(`✅ SUCCESS with ${modelName}!`);
      console.log(`📝 Response: ${text}\n`);
      
      // If successful, test tweet generation
      console.log(`🎯 Testing tweet generation...`);
      const tweetResult = await model.generateContent('Viết 1 tweet về AI, max 280 ký tự');
      const tweetText = (await tweetResult.response).text();
      console.log(`✅ Tweet: ${tweetText}`);
      console.log(`📊 Length: ${tweetText.length} characters\n`);
      
      console.log(`🎉 Use this model: ${modelName}\n`);
      break; // Stop after first success
    } catch (error) {
      console.log(`❌ Failed with ${modelName}: ${error.message}\n`);
    }
  }
}

testModels();










