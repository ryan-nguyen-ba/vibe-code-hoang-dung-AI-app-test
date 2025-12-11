# Database Migrations

## Overview

This directory contains database migration scripts for schema changes and data transformations.

## Available Migrations

| # | Name | Description | Status |
|---|------|-------------|--------|
| 002 | `ideas_status_enum` | Update Ideas status enum values | ⚠️ Breaking |
| 003 | `briefs_status_enum` | Update Briefs status enum values | ⚠️ Breaking |

## Running Migrations

### Prerequisites

1. Backup your database before running migrations:
```bash
# For MongoDB
mongodump --uri="mongodb://localhost:27017/ai_content_studio" --out=./backup
```

2. Make sure your database connection is configured in `.env`:
```
MONGODB_URI=mongodb://localhost:27017/ai_content_studio
```

### Execute Migrations

```bash
# Run all migrations (forward)
cd backend/migrations
node run-migrations.js up

# Rollback all migrations
node run-migrations.js down
```

## Migration Details

### 002: Ideas Status Enum

**Purpose**: Align Ideas status values with spec requirements

**Mapping**:
- `draft` → `new`
- `in-progress` → `selected`
- `published` → `approved`

**Affected Models**: `Idea`

**Breaking Change**: Yes - All existing ideas will have updated status values

### 003: Briefs Status Enum

**Purpose**: Align Briefs status values with spec requirements

**Mapping**:
- `draft` → `draft` (unchanged)
- `completed` → `approved`
- `archived` → `draft` (demote for re-review)

**New Status**: `in_review` (for review stage)

**Affected Models**: `ContentBrief`

**Breaking Change**: Yes - Briefs in "completed" or "archived" status will change

## Rollback Strategy

If something goes wrong after migration:

1. **Stop the application immediately**
2. **Run rollback**:
   ```bash
   node run-migrations.js down
   ```
3. **Restore from backup** if needed:
   ```bash
   mongorestore --uri="mongodb://localhost:27017/ai_content_studio" ./backup/ai_content_studio
   ```
4. **Revert code changes** to models

## Testing

Before running in production:

1. Test on a copy of production data
2. Verify counts before and after:
   ```javascript
   // Before migration
   db.ideas.countDocuments({ status: 'draft' })
   db.ideas.countDocuments({ status: 'in-progress' })
   
   // After migration
   db.ideas.countDocuments({ status: 'new' })
   db.ideas.countDocuments({ status: 'selected' })
   ```
3. Check that UI displays statuses correctly
4. Verify filtering still works

## Post-Migration Checklist

- [ ] Verify all ideas have valid status values
- [ ] Verify all briefs have valid status values
- [ ] Test status filters in frontend
- [ ] Test status transitions
- [ ] Check analytics/dashboard stats
- [ ] Verify no data loss (total counts match)

## Notes

- Migrations are **idempotent** - safe to run multiple times
- Always backup before running
- Monitor logs for any errors
- Test rollback procedure in staging first
