/**
 * Idea Generator Service
 * Generate bulk content ideas from persona and industry
 */

const aiService = require('./aiService');

/**
 * Validate a single idea structure
 */
function validateIdea(idea, index) {
  const errors = [];
  
  if (!idea.title || typeof idea.title !== 'string' || idea.title.trim().length === 0) {
    errors.push(`Idea ${index + 1}: Missing or invalid title`);
  }
  
  if (!idea.description || typeof idea.description !== 'string' || idea.description.trim().length === 0) {
    errors.push(`Idea ${index + 1}: Missing or invalid description`);
  }
  
  if (!idea.rationale || typeof idea.rationale !== 'string' || idea.rationale.trim().length === 0) {
    errors.push(`Idea ${index + 1}: Missing or invalid rationale`);
  }
  
  return errors;
}

/**
 * Remove ALL emojis and special characters from text
 */
function cleanText(text) {
  if (!text) return '';
  
  // Comprehensive emoji removal
  return text
    // Remove all emoji ranges
    .replace(/[\u{1F000}-\u{1F9FF}]/gu, '') // All emoticons & symbols
    .replace(/[\u{2600}-\u{26FF}]/gu, '')   // Misc symbols
    .replace(/[\u{2700}-\u{27BF}]/gu, '')   // Dingbats
    .replace(/[\u{FE00}-\u{FE0F}]/gu, '')   // Variation selectors
    .replace(/[\u{1F300}-\u{1FFFF}]/gu, '') // Extended emoticons
    .replace(/[\u{2000}-\u{3300}]/gu, '')   // Various symbols
    // Remove common emojis by char
    .replace(/[🔥💡✨⚡🎯🚀👉👇📝📊💪🤔😊😮❌✅⭐🎉🌟💼📈🏆👍💯🔔]/g, '')
    .replace(/[😀😃😄😁😆😅😂🤣😊😇🙂🙃😉😌😍🥰😘😗😙😚]/g, '')
    .replace(/[👋👌👍👎👏🙏🤝💪🦾🦿🦵🦶👂👃👣👀👁]/g, '')
    // Remove emoji presentation characters
    .replace(/\uFE0F/g, '')
    .replace(/\u200D/g, '') // Zero-width joiner
    // Clean up whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Generate multiple content ideas based on persona and industry
 * @param {string} persona - Target audience/customer persona
 * @param {string} industry - Business industry
 * @param {number} count - Number of ideas to generate (default: 10)
 * @param {string} provider - AI provider (default: gemini)
 * @param {number} attempt - Current attempt number (for retry)
 * @returns {Array} Array of generated ideas
 */
async function generateContentIdeas(persona, industry, count = 10, provider = 'openai', attempt = 1) {
  const maxAttempts = 3;
  
  console.log(`\n🎯 Generating ${count} content ideas (Attempt ${attempt}/${maxAttempts})...`);
  console.log(`📊 Persona: ${persona}`);
  console.log(`🏢 Industry: ${industry}`);
  console.log(`🤖 Provider: ${provider}`);

  // Tạo prompt chi tiết - YÊU CẦU CHUYÊN NGHIỆP, KHÔNG EMOJI
  const prompt = `
You are a professional B2B content marketing strategist. Generate EXACTLY ${count} content ideas in Vietnamese.

TARGET AUDIENCE: ${persona}
INDUSTRY: ${industry}

STRICT REQUIREMENTS:
1. Generate EXACTLY ${count} ideas - no more, no less
2. Each idea MUST have these 3 fields:
   - title: Professional headline (40-80 characters)
   - description: Brief summary (80-120 characters)  
   - rationale: Why this fits the audience (120-200 characters)
3. ABSOLUTELY NO emojis, icons, or special characters (🔥💡✨⚡🎯 etc.)
4. Professional tone - like a business report
5. Content must be practical and actionable
6. Diverse topics and formats

OUTPUT FORMAT - Pure JSON array only:
[
  {
    "title": "Professional Headline Here",
    "description": "Brief summary of the idea",
    "rationale": "Why this idea is relevant and valuable for the target audience"
  }
]

RULES:
- Return ONLY the JSON array
- NO markdown code blocks
- NO explanatory text before or after
- NO emojis anywhere (will be rejected)
- Use plain text only
- Professional business language

EXAMPLE (correct format):
[
  {
    "title": "5 Chien Luoc Marketing Hieu Qua Cho Doanh Nghiep",
    "description": "Phan tich cac chien luoc marketing thanh cong va cach ap dung cho doanh nghiep vua va nho.",
    "rationale": "Giup doanh nghiep tiet kiem thoi gian nghien cuu, ap dung ngay cac chien luoc da duoc chung minh hieu qua, tang ty le thanh cong."
  }
]
`.trim();

  try {
    // Generate với AI
    const result = await aiService.generate({
      prompt: prompt,
      provider: provider,
      temperature: 0.7, // Balanced cho content chuyên nghiệp
    });

    // Parse JSON response
    let ideas = [];
    let validationErrors = [];
    
    try {
      // Remove markdown code blocks and clean text
      let jsonText = result.content.trim();
      
      // Remove markdown
      jsonText = jsonText.replace(/```json\n?/g, '');
      jsonText = jsonText.replace(/```\n?/g, '');
      
      // Remove leading/trailing text before first [ and after last ]
      const firstBracket = jsonText.indexOf('[');
      const lastBracket = jsonText.lastIndexOf(']');
      
      if (firstBracket !== -1 && lastBracket !== -1) {
        jsonText = jsonText.substring(firstBracket, lastBracket + 1);
      }
      
      jsonText = jsonText.trim();

      const parsedIdeas = JSON.parse(jsonText);
      
      if (!Array.isArray(parsedIdeas)) {
        throw new Error('Response is not an array');
      }

      // Validate each idea
      parsedIdeas.forEach((idea, index) => {
        const errors = validateIdea(idea, index);
        validationErrors.push(...errors);
      });

      // Check if we have the correct number of ideas
      if (parsedIdeas.length !== count) {
        validationErrors.push(`Expected ${count} ideas, got ${parsedIdeas.length}`);
      }

      // If validation failed, retry
      if (validationErrors.length > 0) {
        console.error('❌ Validation errors:', validationErrors);
        
        if (attempt < maxAttempts) {
          const waitTime = 2000 * attempt; // Exponential backoff: 2s, 4s, 6s
          console.log(`🔄 Retrying... (Attempt ${attempt + 1}/${maxAttempts})`);
          console.log(`⏳ Waiting ${waitTime}ms...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          return await generateContentIdeas(persona, industry, count, provider, attempt + 1);
        } else {
          throw new Error(`Validation failed after ${maxAttempts} attempts: ${validationErrors.join(', ')}`);
        }
      }

      // Clean up ideas - remove emojis and format properly
      ideas = parsedIdeas.map((idea, index) => ({
        title: cleanText(idea.title),
        description: cleanText(idea.description),
        content: cleanText(idea.rationale), // Use rationale as content
        tags: [persona.split(' ')[0], industry.split(' ')[0], 'content'].slice(0, 3),
        status: 'draft',
        priority: 'medium',
      }));

      console.log(`✅ Generated and validated ${ideas.length} ideas successfully`);
      console.log(`📝 All ideas have: title, description, rationale`);
      console.log(`🧹 Cleaned: No emojis or special characters`);
      
    } catch (parseError) {
      console.error('❌ JSON parse error:', parseError.message);
      console.log('Raw response:', result.content.substring(0, 300));
      
      // Retry if not max attempts
      if (attempt < maxAttempts) {
        console.log(`🔄 Retrying due to parse error... (Attempt ${attempt + 1}/${maxAttempts})`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        return await generateContentIdeas(persona, industry, count, provider, attempt + 1);
      }
      
      throw new Error(`Failed to parse JSON after ${maxAttempts} attempts: ${parseError.message}`);
    }

    return {
      ideas: ideas,
      metadata: {
        persona: persona,
        industry: industry,
        count: ideas.length,
        requestedCount: count,
        provider: result.provider,
        model: result.model,
        generatedAt: result.generatedAt,
        attempts: attempt,
      },
    };

  } catch (error) {
    console.error('❌ Error generating ideas:', error.message);
    
    // If retry failed, throw with detailed message
    if (attempt >= maxAttempts) {
      throw new Error(`Failed to generate ideas after ${maxAttempts} attempts: ${error.message}`);
    }
    
    throw error;
  }
}


/**
 * Generate ideas và lưu vào database
 * @param {Object} data - {persona, industry, count, provider}
 * @param {Array} mockDB - Mock database array (for testing)
 * @returns {Object} Result with saved ideas
 */
async function generateAndSaveIdeas(data, mockDB = null) {
  const { persona, industry, count = 10, provider = 'openai' } = data;

  // Validate input
  if (!persona || !industry) {
    throw new Error('Persona và Industry là bắt buộc');
  }

  if (count < 1 || count > 20) {
    throw new Error('Count phải từ 1 đến 20');
  }

  // Generate ideas
  const result = await generateContentIdeas(persona, industry, count, provider);

  // Save to database (hoặc mock DB)
  const Idea = require('../models/Idea');
  const userId = data.userId || null;
  
  const savedIdeas = [];
  
  for (const ideaData of result.ideas) {
    try {
      const ideaToSave = {
        ...ideaData,
        persona: persona, // Lưu persona từ user input
        industry: industry, // Lưu industry từ user input
        status: 'new',
        user: userId,
      };
      
      if (mockDB) {
        // Save to mock database
        const savedIdea = {
          _id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          ...ideaToSave,
          generatedTweets: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        mockDB.push(savedIdea);
        savedIdeas.push(savedIdea);
      } else {
        // Save to real database
        const idea = new Idea(ideaToSave);
        const saved = await idea.save();
        savedIdeas.push(saved);
      }
    } catch (saveError) {
      console.error('Error saving idea:', saveError);
      // Continue with other ideas even if one fails
    }
  }

  return {
    success: true,
    count: savedIdeas.length,
    ideas: savedIdeas, // Return saved ideas with persona and industry
    metadata: result.metadata,
  };
}

/**
 * Get persona suggestions
 */
function getPersonaSuggestions() {
  return [
    'Doanh nghiệp vừa và nhỏ',
    'Khởi nghiệp công nghệ',
    'Người tiêu dùng trẻ (18-25 tuổi)',
    'Chuyên gia IT/Developer',
    'Marketer & Quảng cáo',
    'Giám đốc & C-level',
    'Sinh viên đại học',
    'Phụ huynh có con nhỏ',
    'Người yêu thể thao',
    'Food lovers / Người mê ẩm thực',
  ];
}

/**
 * Get industry suggestions
 */
function getIndustrySuggestions() {
  return [
    'Công nghệ & AI',
    'Marketing & Quảng cáo',
    'E-commerce & Bán lẻ',
    'Giáo dục & Đào tạo',
    'Y tế & Sức khỏe',
    'Tài chính & Ngân hàng',
    'Du lịch & Khách sạn',
    'Ẩm thực & F&B',
    'Bất động sản',
    'Thời trang & Làm đẹp',
  ];
}

module.exports = {
  generateContentIdeas,
  generateAndSaveIdeas,
  getPersonaSuggestions,
  getIndustrySuggestions,
};

