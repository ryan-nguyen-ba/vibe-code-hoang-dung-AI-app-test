# 🚂 Railway Deployment Guide

## Cấu hình đã setup

### 1. Root package.json
- Đã thêm `start` script để Railway detect
- Script sẽ chạy backend từ thư mục `backend/`

### 2. railway.json
- Config build và deploy commands
- Build: `cd backend && npm ci --only=production`
- Start: `cd backend && node src/server.js`

### 3. Procfile
- Fallback cho Railway nếu không detect package.json start script
- Command: `web: cd backend && node src/server.js`

## Environment Variables cần set trong Railway

Trong Railway Dashboard → Variables, cần set:

```
PORT=5000
NODE_ENV=production
MONGODB_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-secret-key>
JWT_EXPIRE=30d
OPENAI_API_KEY=<your-openai-key>
```

## Cách deploy

### Option 1: Từ GitHub (Recommended)
1. Push code lên GitHub
2. Trong Railway Dashboard → New Project → Deploy from GitHub
3. Chọn repository
4. Railway sẽ tự detect và deploy

### Option 2: Từ CLI
```bash
railway login
railway init
railway up
```

## Troubleshooting

### Lỗi: "No start command was found"
✅ Đã fix bằng cách thêm start script vào root package.json

### Lỗi: "Cannot find module"
- Đảm bảo Railway đã install dependencies trong backend/
- Check build logs trong Railway dashboard

### Lỗi: "MongoDB connection failed"
- Set MONGODB_URI trong Railway Variables
- Đảm bảo MongoDB Atlas allow connections từ Railway IPs

### Lỗi: "Port already in use"
- Railway tự set PORT variable
- Backend sẽ dùng `process.env.PORT` (Railway tự assign)

## Notes

- Railway sẽ tự động assign PORT
- Backend code nằm trong `backend/` folder
- Frontend cần deploy riêng (không deploy trong cùng service này)
- Database: Dùng MongoDB Atlas (cloud) hoặc Railway MongoDB plugin
