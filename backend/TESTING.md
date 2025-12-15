# 🧪 Testing Guide - Backend API

Hướng dẫn test API với JWT Authentication.

## 📋 Preparation

1. Đảm bảo server đang chạy:
```bash
cd backend
npm run dev
```

2. Đảm bảo MongoDB đang chạy

## ✅ Test Flow

### Step 1: Đăng ký User mới

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "123456"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Đăng ký thành công",
  "data": {
    "user": {...},
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**✅ Copy token từ response!**

---

### Step 2: Đăng nhập (hoặc dùng token từ Step 1)

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "123456"
  }'
```

---

### Step 3: Lấy thông tin User

```bash
# Thay YOUR_TOKEN bằng token thực
TOKEN="YOUR_TOKEN"

curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

### Step 4: Tạo Idea đầu tiên

```bash
curl -X POST http://localhost:5000/api/ideas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Chiến lược Content Marketing 2024",
    "description": "Kế hoạch chi tiết cho content marketing",
    "content": "1. Xác định target audience\n2. Tạo content calendar\n3. SEO optimization\n4. Social media distribution",
    "status": "draft",
    "priority": "high",
    "tags": ["marketing", "content", "strategy"]
  }'
```

---

### Step 5: Tạo thêm Ideas

```bash
# Idea 2
curl -X POST http://localhost:5000/api/ideas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "SEO Guide 2024",
    "description": "Best practices cho SEO",
    "content": "Technical SEO, On-page, Off-page strategies",
    "status": "in-progress",
    "priority": "medium",
    "tags": ["seo", "marketing"]
  }'

# Idea 3
curl -X POST http://localhost:5000/api/ideas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Social Media Plan Q1",
    "description": "Kế hoạch social media quý 1",
    "content": "Facebook, Instagram, TikTok strategies",
    "status": "published",
    "priority": "high",
    "tags": ["social-media", "marketing"]
  }'
```

---

### Step 6: Lấy danh sách Ideas

```bash
# Lấy tất cả
curl -X GET http://localhost:5000/api/ideas \
  -H "Authorization: Bearer $TOKEN"

# Filter theo status
curl -X GET "http://localhost:5000/api/ideas?status=published" \
  -H "Authorization: Bearer $TOKEN"

# Filter theo priority
curl -X GET "http://localhost:5000/api/ideas?priority=high" \
  -H "Authorization: Bearer $TOKEN"

# Filter theo tags
curl -X GET "http://localhost:5000/api/ideas?tags=marketing,seo" \
  -H "Authorization: Bearer $TOKEN"

# Search
curl -X GET "http://localhost:5000/api/ideas?search=marketing" \
  -H "Authorization: Bearer $TOKEN"

# Pagination
curl -X GET "http://localhost:5000/api/ideas?page=1&limit=2" \
  -H "Authorization: Bearer $TOKEN"
```

---

### Step 7: Lấy một Idea

```bash
# Thay IDEA_ID bằng ID thực từ response trước
IDEA_ID="6123abc..."

curl -X GET "http://localhost:5000/api/ideas/$IDEA_ID" \
  -H "Authorization: Bearer $TOKEN"
```

---

### Step 8: Update Idea

```bash
curl -X PUT "http://localhost:5000/api/ideas/$IDEA_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "status": "published",
    "priority": "high"
  }'
```

---

### Step 9: Lấy thống kê

```bash
curl -X GET http://localhost:5000/api/ideas/stats \
  -H "Authorization: Bearer $TOKEN"
```

---

### Step 10: Xóa Idea

```bash
curl -X DELETE "http://localhost:5000/api/ideas/$IDEA_ID" \
  -H "Authorization: Bearer $TOKEN"
```

---

### Step 11: Logout

```bash
curl -X POST http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer $TOKEN"
```

---

## ❌ Test Error Cases

### 1. Test không có token
```bash
curl -X GET http://localhost:5000/api/ideas
# Expected: 401 Unauthorized
```

### 2. Test token không hợp lệ
```bash
curl -X GET http://localhost:5000/api/ideas \
  -H "Authorization: Bearer invalid_token"
# Expected: 401 Unauthorized
```

### 3. Test validation errors
```bash
# Title quá dài
curl -X POST http://localhost:5000/api/ideas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "'"$(python3 -c "print('a'*300)")"'",
    "content": "test"
  }'
# Expected: 400 Bad Request
```

### 4. Test truy cập idea của user khác
```bash
# Đăng ký user thứ 2
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "User 2",
    "email": "user2@example.com",
    "password": "123456"
  }'

# Dùng token của user 2 để truy cập idea của user 1
TOKEN2="token_of_user_2"
curl -X GET "http://localhost:5000/api/ideas/$IDEA_ID" \
  -H "Authorization: Bearer $TOKEN2"
# Expected: 403 Forbidden
```

---

## 🧪 Automated Testing Script

Tạo file `test.sh`:

```bash
#!/bin/bash

BASE_URL="http://localhost:5000/api"

echo "🧪 Starting API Tests..."
echo ""

# 1. Register
echo "1️⃣ Testing Register..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test'$(date +%s)'@example.com",
    "password": "123456"
  }')

TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -n "$TOKEN" ]; then
  echo "✅ Register successful! Token received."
else
  echo "❌ Register failed!"
  exit 1
fi

echo ""

# 2. Get Me
echo "2️⃣ Testing Get Me..."
ME_RESPONSE=$(curl -s -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer $TOKEN")

if echo $ME_RESPONSE | grep -q "success.*true"; then
  echo "✅ Get Me successful!"
else
  echo "❌ Get Me failed!"
fi

echo ""

# 3. Create Idea
echo "3️⃣ Testing Create Idea..."
CREATE_RESPONSE=$(curl -s -X POST "$BASE_URL/ideas" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Test Idea",
    "content": "Test content",
    "status": "draft",
    "priority": "high",
    "tags": ["test"]
  }')

IDEA_ID=$(echo $CREATE_RESPONSE | grep -o '"_id":"[^"]*' | cut -d'"' -f4)

if [ -n "$IDEA_ID" ]; then
  echo "✅ Create Idea successful! ID: $IDEA_ID"
else
  echo "❌ Create Idea failed!"
fi

echo ""

# 4. Get All Ideas
echo "4️⃣ Testing Get All Ideas..."
GET_ALL_RESPONSE=$(curl -s -X GET "$BASE_URL/ideas" \
  -H "Authorization: Bearer $TOKEN")

if echo $GET_ALL_RESPONSE | grep -q "success.*true"; then
  echo "✅ Get All Ideas successful!"
else
  echo "❌ Get All Ideas failed!"
fi

echo ""

# 5. Update Idea
echo "5️⃣ Testing Update Idea..."
UPDATE_RESPONSE=$(curl -s -X PUT "$BASE_URL/ideas/$IDEA_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "status": "published"
  }')

if echo $UPDATE_RESPONSE | grep -q "success.*true"; then
  echo "✅ Update Idea successful!"
else
  echo "❌ Update Idea failed!"
fi

echo ""

# 6. Get Stats
echo "6️⃣ Testing Get Stats..."
STATS_RESPONSE=$(curl -s -X GET "$BASE_URL/ideas/stats" \
  -H "Authorization: Bearer $TOKEN")

if echo $STATS_RESPONSE | grep -q "success.*true"; then
  echo "✅ Get Stats successful!"
else
  echo "❌ Get Stats failed!"
fi

echo ""

# 7. Delete Idea
echo "7️⃣ Testing Delete Idea..."
DELETE_RESPONSE=$(curl -s -X DELETE "$BASE_URL/ideas/$IDEA_ID" \
  -H "Authorization: Bearer $TOKEN")

if echo $DELETE_RESPONSE | grep -q "success.*true"; then
  echo "✅ Delete Idea successful!"
else
  echo "❌ Delete Idea failed!"
fi

echo ""
echo "🎉 All tests completed!"
```

**Chạy script:**
```bash
chmod +x test.sh
./test.sh
```

---

## 📊 Expected Results Summary

| Test Case | Expected Status | Expected Message |
|-----------|----------------|------------------|
| Register | 201 | Đăng ký thành công |
| Login | 200 | Đăng nhập thành công |
| Get Me | 200 | Success with user data |
| Create Idea | 201 | Tạo ý tưởng thành công |
| Get All Ideas | 200 | Success with array |
| Get One Idea | 200 | Success with object |
| Update Idea | 200 | Cập nhật thành công |
| Delete Idea | 200 | Xóa thành công |
| Get Stats | 200 | Success with stats |
| No Token | 401 | Vui lòng đăng nhập |
| Invalid Token | 401 | Token không hợp lệ |
| Not Owner | 403 | Không có quyền |

---

**Happy Testing! 🚀**










