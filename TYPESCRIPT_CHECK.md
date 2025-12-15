# 🔍 TypeScript Type Check Guide

Script để kiểm tra lỗi TypeScript trong project.

## 📋 Các Scripts Đã Tạo

### 1. Script Đầy Đủ (Tự động install dependencies)
```bash
./check-typescript.sh
```

Script này sẽ:
- ✅ Tự động kiểm tra và cài đặt TypeScript nếu thiếu
- ✅ Tự động install dependencies nếu cần
- ✅ Check cả frontend và contentgenius-suite
- ✅ Hiển thị kết quả chi tiết

### 2. Script Nhanh (Yêu cầu dependencies đã cài)
```bash
./check-typescript-quick.sh
```

Script này:
- ⚡ Chạy nhanh hơn
- ⚠️ Yêu cầu dependencies đã được cài đặt
- ✅ Check cả frontend và contentgenius-suite

### 3. Check Từng Project Riêng

#### Frontend:
```bash
cd frontend
npm run type-check        # Check một lần
npm run type-check:watch  # Watch mode (tự động check khi file thay đổi)
```

#### ContentGenius Suite:
```bash
cd contentgenius-suite
npm run type-check        # Check một lần
npm run type-check:watch  # Watch mode
```

### 4. Check Từ Root (dùng npm scripts)
```bash
npm run type-check              # Check tất cả (dùng script đầy đủ)
npm run type-check:frontend     # Chỉ check frontend
npm run type-check:suite        # Chỉ check contentgenius-suite
```

## 🔧 Cài Đặt TypeScript

Nếu chưa có TypeScript:

### Frontend:
```bash
cd frontend
npm install --save-dev typescript
```

### ContentGenius Suite:
```bash
cd contentgenius-suite
npm install --save-dev typescript
```

## 📝 TypeScript Config Files

- `frontend/tsconfig.json` - Config cho frontend
- `contentgenius-suite/tsconfig.json` - Config cho contentgenius-suite

## 🐛 Troubleshooting

### Lỗi: "Cannot find module"
```bash
# Đảm bảo dependencies đã được cài
cd frontend && npm install
cd ../contentgenius-suite && npm install
```

### Lỗi: "command not found: tsc"
```bash
# Cài TypeScript
cd frontend && npm install --save-dev typescript
```

### Lỗi: Type errors
- Kiểm tra các file `.ts` và `.tsx` được báo lỗi
- Sửa type errors hoặc thêm type annotations
- Xem chi tiết lỗi trong output của script

## 💡 Tips

1. **Watch Mode**: Dùng `type-check:watch` khi đang develop để tự động detect lỗi
2. **CI/CD**: Dùng `type-check` trong CI pipeline để đảm bảo code không có type errors
3. **Pre-commit**: Có thể thêm vào git hooks để check trước khi commit

## 📊 Output Format

Script sẽ hiển thị:
- ✅ Xanh: Không có lỗi
- ❌ Đỏ: Có lỗi TypeScript
- ⚠️ Vàng: Warning hoặc missing dependencies

## 🎯 Best Practices

1. Chạy `type-check` trước khi commit code
2. Sửa tất cả type errors trước khi deploy
3. Dùng strict mode trong tsconfig.json (đã bật)
4. Không ignore type errors trừ khi thực sự cần thiết
