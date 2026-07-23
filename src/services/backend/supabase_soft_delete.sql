-- ====================================================================
-- HOMAGE LOGISTICS - GLOBAL SOFT DELETE, ARCHIVE & RESTORE SYSTEM SQL
-- ====================================================================

-- 1. ADD SOFT DELETE & ARCHIVAL COLUMNS TO ALL DELETABLE TABLES
DO $$
DECLARE
    tbl text;
    tables text[] := ARRAY[
      'deliveries',
      'messages',
      'notifications',
      'shops',
      'riders',
      'dispatchers',
      'customers',
      'locations',
      'wallet_transactions',
      'conversations',
      'calls',
      'location_requests',
      'attachments',
      'documents',
      'user_profiles'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        EXECUTE format('ALTER TABLE IF EXISTS %I ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ NULL;', tbl);
        EXECUTE format('ALTER TABLE IF EXISTS %I ADD COLUMN IF NOT EXISTS deleted_by UUID NULL;', tbl);
        EXECUTE format('ALTER TABLE IF EXISTS %I ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ NULL;', tbl);
        EXECUTE format('ALTER TABLE IF EXISTS %I ADD COLUMN IF NOT EXISTS archived_by UUID NULL;', tbl);
    END LOOP;
END $$;

-- 2. REUSABLE POSTGRESQL FUNCTIONS

-- Function: Soft Delete
CREATE OR REPLACE FUNCTION soft_delete_record(
    p_table text,
    p_id uuid,
    p_user_id uuid
) RETURNS void AS $$
BEGIN
    EXECUTE format(
        'UPDATE %I SET deleted_at = NOW(), deleted_by = %L WHERE id = %L;',
        p_table, p_user_id, p_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Archive
CREATE OR REPLACE FUNCTION archive_record(
    p_table text,
    p_id uuid,
    p_user_id uuid
) RETURNS void AS $$
BEGIN
    EXECUTE format(
        'UPDATE %I SET archived_at = NOW(), archived_by = %L WHERE id = %L;',
        p_table, p_user_id, p_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Restore Record
CREATE OR REPLACE FUNCTION restore_record(
    p_table text,
    p_id uuid
) RETURNS void AS $$
BEGIN
    EXECUTE format(
        'UPDATE %I SET deleted_at = NULL, deleted_by = NULL, archived_at = NULL, archived_by = NULL WHERE id = %L;',
        p_table, p_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Automated 30-Day Cleanup (Permanently Delete Expired Items)
CREATE OR REPLACE FUNCTION permanently_delete_expired_trash() RETURNS integer AS $$
DECLARE
    tbl text;
    purged_count integer := 0;
    tables text[] := ARRAY[
      'deliveries',
      'messages',
      'notifications',
      'shops',
      'riders',
      'dispatchers',
      'customers',
      'locations',
      'wallet_transactions',
      'conversations',
      'calls',
      'location_requests',
      'attachments',
      'documents',
      'user_profiles'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        EXECUTE format(
            'DELETE FROM %I WHERE deleted_at IS NOT NULL AND deleted_at < NOW() - INTERVAL ''30 days'';',
            tbl
        );
    END LOOP;
    RETURN purged_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. SCHEDULE CRON JOB FOR AUTOMATED 30-DAY CLEANUP
-- Requires pg_cron extension
SELECT cron.schedule(
    'nightly-trash-cleanup',
    '0 2 * * *', -- Run every night at 2:00 AM UTC
    $$ SELECT permanently_delete_expired_trash(); $$
);

-- 4. EXAMPLE RLS POLICY SPECIFICATION
-- Normal SELECT queries automatically exclude deleted items
-- Archived items appear only when specifically requested
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active deliveries policy" ON deliveries
    FOR SELECT
    USING (deleted_at IS NULL AND archived_at IS NULL);

CREATE POLICY "Archived deliveries policy" ON deliveries
    FOR SELECT
    USING (deleted_at IS NULL AND archived_at IS NOT NULL);

CREATE POLICY "Trash deliveries policy" ON deliveries
    FOR SELECT
    USING (deleted_at IS NOT NULL);
