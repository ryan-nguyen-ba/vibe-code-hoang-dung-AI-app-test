# Database Migrations

Thư mục này chứa các file migration SQL để tạo và quản lý schema database.

## 📁 Cấu Trúc Files

- `001_create_content_packs.sql` - Migration cho PostgreSQL
- `001_create_content_packs_mysql.sql` - Migration cho MySQL
- `README.md` - File hướng dẫn này

## 🚀 Cách Sử Dụng

### PostgreSQL

```bash
# Kết nối tới database PostgreSQL
psql -U your_username -d your_database_name

# Chạy migration
\i migrations/001_create_content_packs.sql

# Hoặc từ command line
psql -U your_username -d your_database_name -f migrations/001_create_content_packs.sql
```

### MySQL

```bash
# Kết nối tới database MySQL
mysql -u your_username -p your_database_name

# Chạy migration
source migrations/001_create_content_packs_mysql.sql;

# Hoặc từ command line
mysql -u your_username -p your_database_name < migrations/001_create_content_packs_mysql.sql
```

## 📋 Migration: 001_create_content_packs

Tạo bảng `content_packs` với các đặc điểm:

- **pack_id**: UUID primary key (auto-generated)
- **brief_id**: UUID, foreign key tới `briefs(brief_id)`
- **draft_content**: TEXT field cho nội dung draft
- **word_count**: INTEGER để lưu số từ
- **status**: ENUM với các giá trị: 'draft', 'review', 'approved', 'published'
- **created_at**: TIMESTAMP tự động khi tạo
- **updated_at**: TIMESTAMP tự động cập nhật khi có thay đổi

### Yêu Cầu Tiên Quyết

Trước khi chạy migration này, đảm bảo:

1. ✅ Bảng `briefs` đã tồn tại với cột `brief_id` kiểu UUID/CHAR(36)
2. ✅ Database đã được tạo
3. ✅ User có quyền CREATE TABLE, CREATE INDEX, CREATE TRIGGER

### Kiểm Tra Sau Migration

```sql
-- Kiểm tra bảng đã được tạo
\d content_packs;  -- PostgreSQL
DESCRIBE content_packs;  -- MySQL

-- Kiểm tra foreign key constraint
SELECT 
    CONSTRAINT_NAME,
    TABLE_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_NAME = 'content_packs' AND REFERENCED_TABLE_NAME IS NOT NULL;
```

### Rollback (Nếu Cần)

```sql
-- PostgreSQL
DROP TRIGGER IF EXISTS trigger_update_content_packs_updated_at ON content_packs;
DROP FUNCTION IF EXISTS update_content_packs_updated_at();
DROP TABLE IF EXISTS content_packs CASCADE;
DROP TYPE IF EXISTS content_pack_status;

-- MySQL
DROP TABLE IF EXISTS content_packs;
```

## 📝 Ghi Chú

- Migration này sử dụng UUID cho primary key
- Foreign key có CASCADE để tự động xóa khi brief bị xóa
- `updated_at` tự động cập nhật (trigger cho PostgreSQL, ON UPDATE cho MySQL)
- Index được tạo trên `brief_id` và `status` để tối ưu query

## 🔄 Versioning

Migration files được đặt tên theo format: `###_description.sql`

- Số thứ tự tăng dần: 001, 002, 003...
- Mô tả ngắn gọn về nội dung migration

## ⚠️ Lưu Ý

1. **Luôn backup database** trước khi chạy migration
2. **Kiểm tra dependencies** - đảm bảo các bảng được reference đã tồn tại
3. **Test trên development** trước khi chạy trên production
4. **Ghi lại rollback steps** trong comments của migration file

