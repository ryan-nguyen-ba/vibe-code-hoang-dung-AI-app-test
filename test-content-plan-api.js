// Test script for ContentPlan API
const axios = require('axios');

const API_BASE = 'http://localhost:5001/api';

async function testContentPlanAPI() {
  console.log('🧪 Testing ContentPlan API...\n');

  try {
    // 1. Test GET /api/content-plans/stats
    console.log('1. Testing GET /api/content-plans/stats');
    const statsRes = await axios.get(`${API_BASE}/content-plans/stats`);
    console.log('✅ Stats:', JSON.stringify(statsRes.data, null, 2));
    console.log('');

    // 2. Test GET /api/content-plans
    console.log('2. Testing GET /api/content-plans');
    try {
      const listRes = await axios.get(`${API_BASE}/content-plans`);
      console.log('✅ List:', JSON.stringify(listRes.data, null, 2));
    } catch (err) {
      console.log('❌ Error:', err.response?.data || err.message);
    }
    console.log('');

    // 3. Get an idea first (to link to)
    console.log('3. Getting an idea to link...');
    const ideasRes = await axios.get(`${API_BASE}/ideas`);
    const ideas = ideasRes.data.data || [];
    let ideaId = null;
    
    if (ideas.length > 0) {
      ideaId = ideas[0]._id;
      console.log(`✅ Found idea: ${ideaId}`);
    } else {
      // Create a test idea first
      console.log('   Creating test idea...');
      const ideaRes = await axios.post(`${API_BASE}/ideas`, {
        title: 'Test Idea for Content Plan',
        description: 'This is a test idea',
        content: 'Test content',
        tags: ['test'],
        category: 'test'
      });
      ideaId = ideaRes.data.data._id;
      console.log(`✅ Created idea: ${ideaId}`);
    }
    console.log('');

    // 4. Test POST /api/content-plans
    console.log('4. Testing POST /api/content-plans');
    try {
      const createRes = await axios.post(`${API_BASE}/content-plans`, {
        idea: ideaId,
        content: 'Kế hoạch nội dung test cho ý tưởng này',
        targetAudience: 'Người dùng từ 18-35 tuổi, quan tâm công nghệ',
        keyPoints: [
          'Điểm chính 1: Giới thiệu vấn đề',
          'Điểm chính 2: Giải pháp',
          'Điểm chính 3: Kết luận'
        ],
        status: 'draft'
      });
      console.log('✅ Created:', JSON.stringify(createRes.data, null, 2));
      const createdId = createRes.data.data._id;
      console.log('');

      // 5. Test GET /api/content-plans/:id
      console.log('5. Testing GET /api/content-plans/:id');
      const getRes = await axios.get(`${API_BASE}/content-plans/${createdId}`);
      console.log('✅ Get by ID:', JSON.stringify(getRes.data, null, 2));
      console.log('');

      // 6. Test PUT /api/content-plans/:id
      console.log('6. Testing PUT /api/content-plans/:id');
      const updateRes = await axios.put(`${API_BASE}/content-plans/${createdId}`, {
        content: 'Nội dung đã được cập nhật',
        status: 'review'
      });
      console.log('✅ Updated:', JSON.stringify(updateRes.data, null, 2));
      console.log('');

      // 7. Test GET /api/content-plans/idea/:ideaId
      console.log('7. Testing GET /api/content-plans/idea/:ideaId');
      const byIdeaRes = await axios.get(`${API_BASE}/content-plans/idea/${ideaId}`);
      console.log('✅ Get by Idea ID:', JSON.stringify(byIdeaRes.data, null, 2));
      console.log('');

      // 8. Test DELETE /api/content-plans/:id
      console.log('8. Testing DELETE /api/content-plans/:id');
      const deleteRes = await axios.delete(`${API_BASE}/content-plans/${createdId}`);
      console.log('✅ Deleted:', JSON.stringify(deleteRes.data, null, 2));
      console.log('');

      // 9. Final stats
      console.log('9. Final Stats:');
      const finalStatsRes = await axios.get(`${API_BASE}/content-plans/stats`);
      console.log('✅ Final Stats:', JSON.stringify(finalStatsRes.data, null, 2));

    } catch (err) {
      console.log('❌ Error:', err.response?.data || err.message);
      if (err.response?.data?.errors) {
        console.log('   Validation errors:', err.response.data.errors);
      }
    }

    console.log('\n✅ All tests completed!');
  } catch (err) {
    console.error('❌ Test failed:', err.message);
    if (err.response) {
      console.error('   Response:', err.response.data);
    }
  }
}

// Run tests
testContentPlanAPI();





