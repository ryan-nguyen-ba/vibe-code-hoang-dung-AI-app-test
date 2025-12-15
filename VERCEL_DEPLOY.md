# 🚀 Vercel Deployment Guide

## Cấu hình đã setup

### 1. vercel.json
Đã tạo file `vercel.json` ở root với cấu hình:
- `rootDirectory: "frontend"` - Chỉ định thư mục frontend làm root
- `framework: "vite"` - Chỉ định framework là Vite
- `buildCommand: "npm run build"` - Command để build
- `outputDirectory: "dist"` - Thư mục output sau khi build

## Cách deploy trên Vercel

### Option 1: Từ Vercel Dashboard (Khuyên dùng)

1. **Truy cập:** https://vercel.com
2. **Đăng nhập** và chọn "Add New Project"
3. **Import GitHub Repository:**
   - Chọn repo: `ryan-nguyen-ba/hoang-dung-AI-Content-Multi`
   - Branch: `master`
4. **Cấu hình Project Settings:**
   - **Root Directory:** Chọn `frontend` (QUAN TRỌNG!)
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build` (auto-detected)
   - **Output Directory:** `dist` (auto-detected)
5. **Environment Variables:**
   - Thêm `VITE_API_URL` nếu cần (ví dụ: `https://your-backend-url.com/api`)
6. **Deploy**

### Option 2: Từ CLI

```bash
# Cài đặt Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel

# Hoặc deploy production
vercel --prod
```

## Environment Variables

Trong Vercel Dashboard → Project Settings → Environment Variables, thêm:

```
VITE_API_URL=https://your-backend-api-url.com/api
```

## Troubleshooting

### ❌ Lỗi: "No Next.js version detected"

**Nguyên nhân:** Vercel đang tìm Next.js ở root directory.

**Giải pháp:**
1. Đảm bảo `vercel.json` có `rootDirectory: "frontend"`
2. Hoặc trong Vercel Dashboard, set **Root Directory** = `frontend`

### ❌ Lỗi: "Build failed"

**Kiểm tra:**
- Root Directory đã set đúng là `frontend` chưa?
- `frontend/package.json` có script `build` không?
- Dependencies đã được cài đặt chưa?

### ❌ Lỗi: "Module not found"

**Giải pháp:**
- Đảm bảo tất cả dependencies trong `frontend/package.json` đã được install
- Check `frontend/node_modules` có tồn tại không

## Notes

- ✅ Vercel sẽ tự động detect Vite nếu có `vite.config.js`
- ✅ Build output sẽ ở `frontend/dist`
- ✅ Vercel sẽ tự động deploy khi push code lên GitHub (nếu đã connect)
- ⚠️ Backend cần deploy riêng (Railway, Render, etc.)
