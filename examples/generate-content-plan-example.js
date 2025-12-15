/**
 * 📋 Ví Dụ: Tạo Kế Hoạch Nội Dung Từ Ý Tưởng Bằng AI
 * 
 * File này minh họa cách sử dụng API để AI tự động tạo kế hoạch nội dung
 * từ một ý tưởng đã có trong database.
 */

const axios = require('axios');

// ============================================
// CẤU HÌNH
// ============================================

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5001/api';
const API_ENDPOINT = `${API_BASE_URL}/content-plans/generate`;

// ============================================
// VÍ DỤ 1: TẠO KẾ HOẠCH TỪ IDEA ID
// ============================================

async function generateContentPlanFromIdea(ideaId, options = {}) {
  try {
    const { provider = 'gemini', targetAudience = null } = options;

    console.log(`🚀 Đang tạo kế hoạch nội dung từ idea: ${ideaId}...`);
    console.log(`🤖 Provider: ${provider}`);

    const response = await axios.post(
      API_ENDPOINT,
      {
        ideaId: ideaId,
        provider: provider,
        targetAudience: targetAudience,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.success) {
      console.log('\n✅ Kế hoạch đã được tạo thành công!');
      console.log('\n📋 Thông tin kế hoạch:');
      console.log(`   ID: ${response.data.data._id}`);
      console.log(`   Idea: ${response.data.data.idea?.title || 'N/A'}`);
      console.log(`   Trạng thái: ${response.data.data.status}`);
      console.log(`   Nội dung: ${response.data.data.content.substring(0, 100)}...`);
      console.log(`   Đối tượng: ${response.data.data.targetAudience}`);
      console.log(`   Điểm chính: ${response.data.data.keyPoints?.length || 0} điểm`);

      if (response.data.metadata) {
        console.log('\n🤖 AI Metadata:');
        console.log(`   Provider: ${response.data.metadata.provider}`);
        console.log(`   Model: ${response.data.metadata.model}`);
        console.log(`   Duration: ${response.data.metadata.duration}ms`);
      }

      return response.data.data;
    } else {
      throw new Error(response.data.message || 'Failed to generate plan');
    }
  } catch (error) {
    if (error.response) {
      console.error('❌ API Error:');
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data.message || error.response.data.error}`);
    } else {
      console.error('❌ Error:', error.message);
    }
    throw error;
  }
}

// ============================================
// VÍ DỤ 2: TẠO KẾ HOẠCH VỚI TARGET AUDIENCE CỤ THỂ
// ============================================

async function generatePlanWithTargetAudience(ideaId, targetAudience) {
  try {
    console.log(`\n🎯 Tạo kế hoạch với đối tượng cụ thể: ${targetAudience}`);

    const plan = await generateContentPlanFromIdea(ideaId, {
      provider: 'gemini',
      targetAudience: targetAudience,
    });

    console.log('\n✅ Hoàn thành!');
    return plan;
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    throw error;
  }
}

// ============================================
// VÍ DỤ 3: TẠO KẾ HOẠCH VỚI NHIỀU PROVIDERS
// ============================================

async function generateWithDifferentProviders(ideaId) {
  const providers = ['gemini', 'openai', 'deepseek'];
  const results = [];

  for (const provider of providers) {
    try {
      console.log(`\n🤖 Thử với ${provider}...`);
      const plan = await generateContentPlanFromIdea(ideaId, {
        provider: provider,
      });
      results.push({ provider, success: true, plan });
    } catch (error) {
      console.error(`❌ ${provider} failed:`, error.message);
      results.push({ provider, success: false, error: error.message });
    }
  }

  return results;
}

// ============================================
// VÍ DỤ 4: WORKFLOW HOÀN CHỈNH
// ============================================

async function completeWorkflow() {
  try {
    // Bước 1: Lấy danh sách ideas (giả sử bạn đã có API này)
    console.log('📝 Bước 1: Lấy danh sách ideas...');
    // const ideasResponse = await axios.get(`${API_BASE_URL}/ideas`);
    // const ideas = ideasResponse.data.data || [];
    // const firstIdea = ideas[0];
    
    // Giả sử bạn có idea ID
    const ideaId = 'your_idea_id_here';

    // Bước 2: Tạo kế hoạch từ idea
    console.log('\n🤖 Bước 2: AI tạo kế hoạch nội dung...');
    const plan = await generateContentPlanFromIdea(ideaId, {
      provider: 'gemini',
      targetAudience: 'Người dùng từ 25-45 tuổi, quan tâm công nghệ',
    });

    // Bước 3: Xem kết quả
    console.log('\n✅ Bước 3: Kế hoạch đã được tạo và lưu vào database!');
    console.log(`   Plan ID: ${plan._id}`);
    
    return plan;
  } catch (error) {
    console.error('❌ Workflow failed:', error.message);
    throw error;
  }
}

// ============================================
// SỬ DỤNG
// ============================================

if (require.main === module) {
  console.log('📋 Ví dụ tạo kế hoạch nội dung từ ý tưởng bằng AI\n');

  // Uncomment để chạy ví dụ:
  
  // Ví dụ 1: Tạo kế hoạch đơn giản
  // generateContentPlanFromIdea('your_idea_id_here')
  //   .then(() => console.log('\n✅ Hoàn thành!'))
  //   .catch(error => {
  //     console.error('\n❌ Lỗi:', error.message);
  //     process.exit(1);
  //   });

  // Ví dụ 2: Với target audience cụ thể
  // generatePlanWithTargetAudience(
  //   'your_idea_id_here',
  //   'Marketers từ 25-45 tuổi, quan tâm AI và marketing tự động hóa'
  // );

  // Ví dụ 3: Workflow hoàn chỉnh
  // completeWorkflow();
}

module.exports = {
  generateContentPlanFromIdea,
  generatePlanWithTargetAudience,
  generateWithDifferentProviders,
  completeWorkflow,
};




