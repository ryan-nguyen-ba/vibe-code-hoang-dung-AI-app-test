/**
 * Content Plan Service
 * Service để AI tự động tạo kế hoạch nội dung từ ý tưởng
 */

const aiService = require('./aiService');

/**
 * Generate Content Plan từ Idea sử dụng AI
 * @param {Object} idea - Idea object từ database
 * @param {Object} options - Options cho generation
 * @returns {Object} Generated content plan data
 */
async function generateContentPlanFromIdea(idea, options = {}) {
  const {
    provider = 'openai',
    temperature = 0.7,
    includeKeyPoints = true,
    targetAudience = null, // Nếu null, AI sẽ tự suggest
  } = options;

  console.log(`\n🎯 Generating Content Plan from Idea...`);
  console.log(`📝 Idea: ${idea.title || idea._id}`);
  console.log(`🤖 Provider: ${provider}`);

  // Tạo prompt chi tiết cho AI
  const prompt = `
Bạn là một chuyên gia lập kế hoạch nội dung chuyên nghiệp. Hãy tạo một bản kế hoạch nội dung chi tiết dựa trên ý tưởng được cung cấp.

Ý TƯỞNG:
- Tiêu đề: ${idea.title || 'N/A'}
- Mô tả: ${idea.description || idea.content || 'N/A'}
- Nội dung: ${idea.content || idea.description || 'N/A'}

YÊU CẦU:
1. Tạo một kế hoạch nội dung chi tiết, có cấu trúc rõ ràng
2. Xác định đối tượng người đọc phù hợp
3. Liệt kê các điểm chính cần triển khai
4. Viết bằng tiếng Việt, chuyên nghiệp
5. Kế hoạch phải thực tế và có thể triển khai được

${targetAudience ? `ĐỐI TƯỢNG NGƯỜI ĐỌC: ${targetAudience}` : ''}

OUTPUT FORMAT - JSON chỉ:
{
  "content": "Nội dung kế hoạch chi tiết (tối đa 5000 ký tự). Bao gồm:\n- Mục tiêu của kế hoạch\n- Cấu trúc nội dung\n- Timeline/timeline gợi ý\n- Các bước triển khai\n- Kết quả mong đợi",
  "targetAudience": "Mô tả chi tiết đối tượng người đọc, bao gồm: độ tuổi, sở thích, nhu cầu, pain points (tối đa 500 ký tự)",
  "keyPoints": [
    "Điểm chính 1 (ngắn gọn, súc tích)",
    "Điểm chính 2",
    "Điểm chính 3",
    "Điểm chính 4",
    "Điểm chính 5"
  ]
}

RULES:
- Trả về CHỈ JSON object, không có markdown code blocks
- Không có text giải thích trước hoặc sau JSON
- Nội dung phải chi tiết, chuyên nghiệp
- Đối tượng người đọc phải cụ thể và rõ ràng
- Các điểm chính phải ngắn gọn, dễ hiểu
- Tối đa ${includeKeyPoints ? '5-7' : '3-5'} điểm chính

EXAMPLE (correct format):
{
  "content": "Kế hoạch nội dung chi tiết:\n\n1. MỤC TIÊU:\n- Mục tiêu 1\n- Mục tiêu 2\n\n2. CẤU TRÚC NỘI DUNG:\n- Phần 1: Giới thiệu\n- Phần 2: Phân tích\n- Phần 3: Kết luận\n\n3. TIMELINE:\n- Tuần 1: Nghiên cứu\n- Tuần 2: Viết nội dung\n- Tuần 3: Review và publish",
  "targetAudience": "Người dùng từ 25-45 tuổi, quan tâm công nghệ và marketing số, đang tìm kiếm giải pháp để tối ưu hóa chiến dịch marketing của mình",
  "keyPoints": [
    "Tập trung vào giá trị thực tế và ứng dụng",
    "Sử dụng case studies và ví dụ cụ thể",
    "Tối ưu hóa cho SEO và social media",
    "Tạo content có thể share và viral",
    "Đo lường và phân tích hiệu quả"
  ]
}
`.trim();

  try {
    // Gọi AI service
    const result = await aiService.generate({
      prompt: prompt,
      provider: provider,
      temperature: temperature,
    });

    // Parse JSON response
    let planData;
    try {
      let jsonText = result.content.trim();

      // Remove markdown code blocks
      jsonText = jsonText.replace(/```json\n?/g, '');
      jsonText = jsonText.replace(/```\n?/g, '');

      // Extract JSON object
      const firstBrace = jsonText.indexOf('{');
      const lastBrace = jsonText.lastIndexOf('}');

      if (firstBrace !== -1 && lastBrace !== -1) {
        jsonText = jsonText.substring(firstBrace, lastBrace + 1);
      }

      jsonText = jsonText.trim();
      planData = JSON.parse(jsonText);

      // Validate structure
      if (!planData.content || !planData.targetAudience) {
        throw new Error('Missing required fields in AI response');
      }

      // Ensure keyPoints is an array
      if (!Array.isArray(planData.keyPoints)) {
        planData.keyPoints = [];
      }

      // Limit keyPoints count
      if (planData.keyPoints.length > 7) {
        planData.keyPoints = planData.keyPoints.slice(0, 7);
      }

      // Validate length constraints
      if (planData.content.length > 5000) {
        planData.content = planData.content.substring(0, 4997) + '...';
      }

      if (planData.targetAudience.length > 500) {
        planData.targetAudience = planData.targetAudience.substring(0, 497) + '...';
      }

      // Clean up keyPoints
      planData.keyPoints = planData.keyPoints
        .map(point => String(point).trim())
        .filter(point => point.length > 0)
        .slice(0, 7);

    } catch (parseError) {
      console.error('❌ Error parsing AI response:', parseError);
      console.error('Raw response:', result.content);
      
      // Fallback: Create a basic plan from the raw response
      planData = {
        content: result.content.substring(0, 5000),
        targetAudience: targetAudience || 'Người đọc quan tâm đến chủ đề này',
        keyPoints: extractKeyPointsFromText(result.content),
      };
    }

    console.log('✅ Content Plan generated successfully');
    console.log(`📊 Content length: ${planData.content.length} chars`);
    console.log(`📋 Key points: ${planData.keyPoints.length}`);

    return {
      ...planData,
      metadata: {
        provider: result.provider,
        model: result.model,
        generatedAt: result.generatedAt,
        duration: result.duration,
        usage: result.usage,
      },
    };

  } catch (error) {
    console.error('❌ Error generating content plan:', error.message);
    throw new Error(`Failed to generate content plan: ${error.message}`);
  }
}

/**
 * Extract key points from text (fallback method)
 */
function extractKeyPointsFromText(text) {
  const points = [];
  const lines = text.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    // Look for lines that start with numbers, bullets, or dashes
    if (
      /^[\d\-•\*]\s+/.test(trimmed) ||
      /^[A-ZÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴĐ][A-ZÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴĐ\s]+:/.test(trimmed)
    ) {
      const point = trimmed.replace(/^[\d\-•\*]\s+/, '').replace(/^[A-ZÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴĐ\s]+:\s*/, '').trim();
      if (point.length > 0 && point.length < 200) {
        points.push(point);
      }
    }
    if (points.length >= 7) break;
  }

  return points.length > 0 ? points : [
    'Tập trung vào giá trị thực tế',
    'Sử dụng ví dụ cụ thể',
    'Tối ưu hóa cho đối tượng mục tiêu',
  ];
}

module.exports = {
  generateContentPlanFromIdea,
  extractKeyPointsFromText,
};



