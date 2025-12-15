-- Migration Rollback: Drop content_packs table
-- Description: Removes the content_packs table and related objects
-- Date: 2024-12-01

-- PostgreSQL Version

-- Drop trigger first
DROP TRIGGER IF EXISTS trigger_update_content_packs_updated_at ON content_packs;

-- Drop function
DROP FUNCTION IF EXISTS update_content_packs_updated_at();

-- Drop table (CASCADE will remove dependent objects)
DROP TABLE IF EXISTS content_packs CASCADE;

-- Drop ENUM type (only if no other tables use it)
-- Note: Uncomment only if you're sure no other tables use this ENUM type
-- DROP TYPE IF EXISTS content_pack_status;




