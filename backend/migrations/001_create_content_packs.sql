-- Migration: Create content_packs table
-- Description: Creates the content_packs table with foreign key to briefs table
-- Date: 2024-12-01

-- PostgreSQL Version

-- Create ENUM type for status (if not exists)
DO $$ BEGIN
    CREATE TYPE content_pack_status AS ENUM ('draft', 'review', 'approved', 'published');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create content_packs table
CREATE TABLE IF NOT EXISTS content_packs (
    pack_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brief_id UUID NOT NULL,
    draft_content TEXT,
    word_count INTEGER DEFAULT 0,
    status content_pack_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_content_packs_brief_id 
        FOREIGN KEY (brief_id) 
        REFERENCES briefs(brief_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- Create index on brief_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_content_packs_brief_id ON content_packs(brief_id);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_content_packs_status ON content_packs(status);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_content_packs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS trigger_update_content_packs_updated_at ON content_packs;
CREATE TRIGGER trigger_update_content_packs_updated_at
    BEFORE UPDATE ON content_packs
    FOR EACH ROW
    EXECUTE FUNCTION update_content_packs_updated_at();

-- Add comments for documentation
COMMENT ON TABLE content_packs IS 'Stores content packs associated with content briefs';
COMMENT ON COLUMN content_packs.pack_id IS 'Primary key: UUID identifier for the content pack';
COMMENT ON COLUMN content_packs.brief_id IS 'Foreign key: Reference to briefs table';
COMMENT ON COLUMN content_packs.draft_content IS 'The draft content text';
COMMENT ON COLUMN content_packs.word_count IS 'Number of words in the draft content';
COMMENT ON COLUMN content_packs.status IS 'Status of the content pack: draft, review, approved, or published';
COMMENT ON COLUMN content_packs.created_at IS 'Timestamp when the record was created';
COMMENT ON COLUMN content_packs.updated_at IS 'Timestamp when the record was last updated (auto-updated)';

