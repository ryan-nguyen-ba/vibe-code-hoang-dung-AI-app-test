/**
 * 📋 Ví Dụ Sử Dụng ContentPlan Model
 * 
 * File này minh họa cách sử dụng model ContentPlan
 * để tạo, đọc, cập nhật và xóa kế hoạch nội dung.
 */

const ContentPlan = require('../backend/src/models/ContentPlan');
const Idea = require('../backend/src/models/Idea');

// ============================================
// 1. TẠO KẾ HOẠCH MỚI
// ============================================

async function createContentPlanExample() {
  try {
    // Giả sử bạn đã có idea_id và user_id
    const ideaId = 'your_idea_id_here';
    const userId = 'your_user_id_here';

    const newPlan = await ContentPlan.create({
      idea: ideaId,              // ID của ý tưởng
      user: userId,              // ID người dùng
      content: `
        Kế hoạch nội dung chi tiết:
        
        1. Mục tiêu: Tạo bài viết về AI trong Marketing
        2. Nội dung chính:
           - Giới thiệu về AI và marketing
           - Các công cụ AI phổ biến
           - Case studies và best practices
        3. Timeline: 2 tuần
        4. Kênh phân phối: Blog, Social Media
      `,
      targetAudience: 'Marketers từ 25-45 tuổi, quan tâm công nghệ và marketing số',
      keyPoints: [
        'AI đang thay đổi cách làm marketing',
        'Các công cụ AI giúp tự động hóa quy trình',
        'Cần hiểu và áp dụng AI để cạnh tranh',
        'ROI của AI trong marketing rất cao'
      ],
      status: 'draft'  // Hoặc 'review', 'approved', 'rejected'
    });

    console.log('✅ Kế hoạch đã tạo:', newPlan);
    return newPlan;
  } catch (error) {
    console.error('❌ Lỗi khi tạo kế hoạch:', error.message);
    throw error;
  }
}

// ============================================
// 2. LẤY TẤT CẢ KẾ HOẠCH
// ============================================

async function getAllContentPlansExample() {
  try {
    // Lấy tất cả kế hoạch với thông tin idea và user
    const plans = await ContentPlan.find()
      .populate('idea', 'title description')  // Lấy title và description của idea
      .populate('user', 'name email')         // Lấy name và email của user
      .sort({ createdAt: -1 });              // Sắp xếp mới nhất trước

    console.log(`✅ Tìm thấy ${plans.length} kế hoạch:`);
    plans.forEach((plan, index) => {
      console.log(`\n${index + 1}. ${plan.idea?.title || 'N/A'}`);
      console.log(`   Trạng thái: ${plan.status}`);
      console.log(`   Tạo bởi: ${plan.user?.name || 'N/A'}`);
      console.log(`   Ngày tạo: ${plan.createdAt}`);
    });

    return plans;
  } catch (error) {
    console.error('❌ Lỗi khi lấy kế hoạch:', error.message);
    throw error;
  }
}

// ============================================
// 3. LẤY KẾ HOẠCH THEO IDEA ID
// ============================================

async function getPlansByIdeaIdExample(ideaId) {
  try {
    const plans = await ContentPlan.find({ idea: ideaId })
      .populate('idea')
      .populate('user')
      .sort({ createdAt: -1 });

    console.log(`✅ Tìm thấy ${plans.length} kế hoạch cho idea ${ideaId}:`);
    return plans;
  } catch (error) {
    console.error('❌ Lỗi khi lấy kế hoạch theo idea:', error.message);
    throw error;
  }
}

// ============================================
// 4. LẤY MỘT KẾ HOẠCH THEO ID
// ============================================

async function getContentPlanByIdExample(planId) {
  try {
    const plan = await ContentPlan.findById(planId)
      .populate('idea', 'title description content')
      .populate('user', 'name email');

    if (!plan) {
      throw new Error('Không tìm thấy kế hoạch');
    }

    console.log('✅ Kế hoạch tìm thấy:');
    console.log(`   Tiêu đề idea: ${plan.idea?.title || 'N/A'}`);
    console.log(`   Nội dung: ${plan.content.substring(0, 100)}...`);
    console.log(`   Đối tượng: ${plan.targetAudience}`);
    console.log(`   Điểm chính: ${plan.keyPoints.length} điểm`);
    console.log(`   Trạng thái: ${plan.status}`);

    return plan;
  } catch (error) {
    console.error('❌ Lỗi khi lấy kế hoạch:', error.message);
    throw error;
  }
}

// ============================================
// 5. CẬP NHẬT KẾ HOẠCH
// ============================================

async function updateContentPlanExample(planId) {
  try {
    const updatedPlan = await ContentPlan.findByIdAndUpdate(
      planId,
      {
        content: 'Nội dung đã được cập nhật...',
        status: 'approved',
        keyPoints: [
          'Điểm chính 1 (đã cập nhật)',
          'Điểm chính 2 (mới)',
          'Điểm chính 3 (mới)'
        ]
      },
      {
        new: true,                // Trả về bản mới sau khi cập nhật
        runValidators: true       // Chạy validation
      }
    ).populate('idea').populate('user');

    if (!updatedPlan) {
      throw new Error('Không tìm thấy kế hoạch để cập nhật');
    }

    console.log('✅ Kế hoạch đã cập nhật:', updatedPlan);
    return updatedPlan;
  } catch (error) {
    console.error('❌ Lỗi khi cập nhật kế hoạch:', error.message);
    throw error;
  }
}

// ============================================
// 6. XÓA KẾ HOẠCH
// ============================================

async function deleteContentPlanExample(planId) {
  try {
    const deletedPlan = await ContentPlan.findByIdAndDelete(planId);

    if (!deletedPlan) {
      throw new Error('Không tìm thấy kế hoạch để xóa');
    }

    console.log('✅ Kế hoạch đã xóa:', deletedPlan);
    return deletedPlan;
  } catch (error) {
    console.error('❌ Lỗi khi xóa kế hoạch:', error.message);
    throw error;
  }
}

// ============================================
// 7. TÌM KIẾM KẾ HOẠCH
// ============================================

async function searchContentPlansExample() {
  try {
    // Tìm kiếm theo trạng thái
    const draftPlans = await ContentPlan.find({ status: 'draft' });
    console.log(`✅ Tìm thấy ${draftPlans.length} kế hoạch nháp`);

    // Tìm kiếm theo user
    const userId = 'your_user_id_here';
    const userPlans = await ContentPlan.find({ user: userId });
    console.log(`✅ Tìm thấy ${userPlans.length} kế hoạch của user`);

    // Tìm kiếm theo nhiều điều kiện
    const approvedPlans = await ContentPlan.find({
      status: 'approved',
      user: userId
    }).populate('idea');

    console.log(`✅ Tìm thấy ${approvedPlans.length} kế hoạch đã duyệt của user`);

    return {
      draftPlans,
      userPlans,
      approvedPlans
    };
  } catch (error) {
    console.error('❌ Lỗi khi tìm kiếm:', error.message);
    throw error;
  }
}

// ============================================
// 8. VÍ DỤ HOÀN CHỈNH: TẠO KẾ HOẠCH TỪ IDEA
// ============================================

async function createPlanFromIdeaExample() {
  try {
    // 1. Tìm một idea
    const ideas = await Idea.find().limit(1);
    if (ideas.length === 0) {
      throw new Error('Không có idea nào trong database');
    }

    const idea = ideas[0];
    console.log(`📝 Sử dụng idea: ${idea.title}`);

    // 2. Tạo kế hoạch từ idea đó
    const plan = await ContentPlan.create({
      idea: idea._id,
      user: idea.user,  // Cùng user với idea
      content: `
        Kế hoạch nội dung dựa trên ý tưởng: ${idea.title}
        
        Nội dung chi tiết:
        ${idea.content}
        
        Kế hoạch triển khai:
        1. Nghiên cứu và phân tích
        2. Viết nội dung
        3. Review và chỉnh sửa
        4. Publish
      `,
      targetAudience: 'Độc giả quan tâm đến chủ đề này',
      keyPoints: [
        idea.title,
        idea.description,
        'Điểm chính 3'
      ],
      status: 'draft'
    });

    // 3. Lấy kế hoạch với đầy đủ thông tin
    const fullPlan = await ContentPlan.findById(plan._id)
      .populate('idea', 'title description')
      .populate('user', 'name email');

    console.log('\n✅ Đã tạo kế hoạch thành công:');
    console.log(JSON.stringify(fullPlan, null, 2));

    return fullPlan;
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    throw error;
  }
}

// ============================================
// EXPORT CÁC FUNCTION
// ============================================

module.exports = {
  createContentPlanExample,
  getAllContentPlansExample,
  getPlansByIdeaIdExample,
  getContentPlanByIdExample,
  updateContentPlanExample,
  deleteContentPlanExample,
  searchContentPlansExample,
  createPlanFromIdeaExample
};

// ============================================
// NẾU CHẠY TRỰC TIẾP FILE NÀY
// ============================================

if (require.main === module) {
  console.log('🚀 Chạy ví dụ sử dụng ContentPlan Model...\n');
  
  // Uncomment để chạy ví dụ:
  // createPlanFromIdeaExample()
  //   .then(() => {
  //     console.log('\n✅ Hoàn thành!');
  //     process.exit(0);
  //   })
  //   .catch((error) => {
  //     console.error('\n❌ Lỗi:', error);
  //     process.exit(1);
  //   });
}




