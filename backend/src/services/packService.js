/**
 * Content Pack Service
 * Handles content pack generation from briefs
 */

const ContentBrief = require('../models/ContentBrief');

/**
 * Create prompt from ContentBrief for LLM generation
 * @param {Object} brief - ContentBrief object
 * @param {string} audience - Optional audience override
 * @returns {string} - Formatted prompt for LLM
 */
function createPromptFromBrief(brief, audience = null) {
  const targetAudience = audience || (brief.targetAudience && brief.targetAudience.length > 0 
    ? brief.targetAudience.join(', ') 
    : 'general audience');

  const toneDescriptions = {
    professional: 'chuyên nghiệp, trang trọng, học thuật',
    casual: 'thân thiện, gần gũi, dễ hiểu',
    witty: 'thông minh, hài hước, thú vị',
    informative: 'rõ ràng, chi tiết, có giá trị thông tin',
  };

  const tone = toneDescriptions[brief.toneOfVoice] || toneDescriptions.professional;

  const keywordsText = brief.keywords && brief.keywords.length > 0
    ? `Keywords: ${brief.keywords.join(', ')}\n`
    : '';

  const structureText = brief.contentStructure && brief.contentStructure.length > 0
    ? `Cấu trúc nội dung:\n${brief.contentStructure.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n`
    : '';

  const prompt = `
Hãy viết một bài content dựa trên brief sau:

TIÊU ĐỀ: ${brief.title}

MỤC TIÊU:
${brief.objective}

ĐỐI TƯỢNG MỤC TIÊU: ${targetAudience}

TONE: ${tone}

${keywordsText}
${structureText}
YÊU CẦU:
- Viết nội dung chi tiết, có giá trị
- Phù hợp với tone đã chỉ định
- Tối ưu cho đối tượng mục tiêu
- Cấu trúc rõ ràng, dễ đọc
- Viết bằng tiếng Việt

NỘI DUNG:
`.trim();

  return prompt;
}

/**
 * Validate brief exists and belongs to user
 * @param {string} briefId - Brief ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - Brief object
 */
async function validateBrief(briefId, userId) {
  let brief;
  
  if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
    brief = await global.mockDB.ContentBrief.findById(briefId);
  } else {
    brief = await ContentBrief.findById(briefId);
  }

  if (!brief) {
    throw new Error('Content brief not found');
  }

  // Check ownership if userId provided
  if (userId && brief.user.toString() !== userId) {
    throw new Error('Not authorized to access this brief');
  }

  return brief;
}

/**
 * Validate pack status transition
 * @param {string} current - Current status
 * @param {string} next - Next status
 * @returns {{ passed: boolean, error?: string }} - Validation result
 */
function validatePackStatusTransition(current, next) {
  // Valid transitions
  const validTransitions = {
    'draft': ['review'],
    'review': ['approved'],
    'approved': ['published'],
  };

  // Check if current status exists
  if (!validTransitions[current]) {
    return {
      passed: false,
      error: `Invalid current status: ${current}. Valid statuses are: draft, review, approved, published`,
    };
  }

  // Check if transition is allowed
  if (!validTransitions[current].includes(next)) {
    const allowedStatuses = validTransitions[current].join(', ');
    return {
      passed: false,
      error: `Cannot transition from "${current}" to "${next}". Allowed transitions from "${current}": ${allowedStatuses}`,
    };
  }

  // Transition is valid
  return {
    passed: true,
  };
}

module.exports = {
  createPromptFromBrief,
  validateBrief,
  validatePackStatusTransition,
};

