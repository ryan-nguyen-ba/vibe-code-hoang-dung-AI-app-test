# 🚀 AI Content Management Application

Ứng dụng quản lý nội dung với tích hợp AI, hỗ trợ tạo và quản lý ý tưởng nội dung tự động.

## ✨ Tính năng

- 🤖 **AI Integration**: OpenAI, Google Gemini, Anthropic Claude, Deepseek
- 📝 **Quản lý ý tưởng**: CRUD đầy đủ cho ý tưởng nội dung
- 📅 **Lập lịch đăng bài**: Tự động đăng bài theo lịch
- 📊 **Analytics**: Thống kê và phân tích nội dung
- 🎨 **Modern UI**: Giao diện hiện đại với React và Tailwind CSS
- 🔐 **Authentication**: Hệ thống xác thực người dùng

## 🛠️ Tech Stack

### Backend
- Node.js + Express
- MongoDB (với Mock DB fallback)
- JWT Authentication
- AI Services Integration

### Frontend
- React 18
- Vite
- Tailwind CSS
- Axios

## 🚀 Cài đặt và Chạy

### Yêu cầu
- Node.js >= 16.x
- MongoDB (Local hoặc MongoDB Atlas)

### Quick Start

1. **Clone repository:**
```bash
git clone https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app.git
cd vibe-code-hoang-dung-AI-app
```

2. **Cài đặt dependencies:**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **Cấu hình environment:**

Tạo file `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/idea-ai-dev
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=your_openai_api_key
```

Tạo file `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

4. **Chạy ứng dụng:**

**Cách 1: Dùng script tự động**
```bash
./start-all.sh
```

**Cách 2: Chạy thủ công**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

5. **Mở browser:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📚 Documentation

- [Setup Guide](./SETUP_GUIDE.md)
- [API Documentation](./backend/API_DOCUMENTATION.md)
- [AI Service Guide](./AI_SERVICE_GUIDE.md)
- [MongoDB Setup](./UPDATE_MONGODB.md)

## 🗄️ Database

Ứng dụng hỗ trợ:
- **MongoDB Local**: Cài đặt MongoDB trên máy
- **MongoDB Atlas**: Cloud database (khuyên dùng)
- **Mock Database**: Tự động fallback nếu không có MongoDB

Xem [UPDATE_MONGODB.md](./UPDATE_MONGODB.md) để biết cách cấu hình MongoDB Atlas.

## 🤖 AI Providers

Ứng dụng hỗ trợ nhiều AI providers:
- OpenAI GPT
- Google Gemini
- Anthropic Claude
- Deepseek

Cấu hình API keys trong `backend/.env`.

## 📝 Scripts hữu ích

- `./start-all.sh` - Khởi động tất cả services
- `./stop-all.sh` - Dừng tất cả services
- `./open-app.sh` - Mở ứng dụng trong browser
- `./auto-setup-mongo.sh` - Cấu hình MongoDB Atlas
- `./quick-update-mongo.sh` - Cập nhật MongoDB connection string

## 🐛 Troubleshooting

Xem [FIX_ERROR.md](./FIX_ERROR.md) và [MO_BROWSER.md](./MO_BROWSER.md) để biết cách khắc phục các lỗi thường gặp.

## 📄 License

MIT

## 👥 Contributors

- Ryan Nguyen Ba

## 🔗 Links

- GitHub: https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app

---

Made with ❤️ using React, Node.js, and AI


