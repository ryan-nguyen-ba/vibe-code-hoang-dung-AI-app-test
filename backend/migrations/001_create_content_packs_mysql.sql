-- Migration: Create content_packs table (MySQL Version)
-- Description: Creates the content_packs table with foreign key to briefs table
-- Date: 2024-12-01
-- Database: MySQL 8.0+

-- Create content_packs table
CREATE TABLE IF NOT EXISTS content_packs (
    pack_id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    brief_id CHAR(36) NOT NULL,
    draft_content TEXT,
    word_count INT DEFAULT 0,
    status ENUM('draft', 'review', 'approved', 'published') NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_content_packs_brief_id 
        FOREIGN KEY (brief_id) 
        REFERENCES briefs(brief_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    
    -- Index for foreign key (MySQL automatically creates index, but explicit is better)
    INDEX idx_content_packs_brief_id (brief_id),
    INDEX idx_content_packs_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Note: MySQL automatically handles updated_at with ON UPDATE CURRENT_TIMESTAMP
-- No trigger needed for MySQL version




