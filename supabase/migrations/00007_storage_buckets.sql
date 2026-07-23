-- ====================================================================
-- HOMAGE LOGISTICS - STORAGE BUCKETS & RLS POLICIES MIGRATION
-- Database: Supabase PostgreSQL
-- Version: 1.0.6
-- ====================================================================

-- 1. Create Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('profile-images', 'profile-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
    ('attachments', 'attachments', true, 15728640, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'audio/webm', 'audio/ogg', 'audio/mp3', 'video/mp4']),
    ('documents', 'documents', false, 15728640, ARRAY['image/jpeg', 'image/png', 'application/pdf']),
    ('delivery-images', 'delivery-images', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET 
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Storage Row-Level Security Policies

-- A. Profile Images
DROP POLICY IF EXISTS "Public Read Profile Images" ON storage.objects;
CREATE POLICY "Public Read Profile Images" 
    ON storage.objects FOR SELECT 
    USING (bucket_id = 'profile-images');

DROP POLICY IF EXISTS "Authenticated Users Upload Profile Images" ON storage.objects;
CREATE POLICY "Authenticated Users Upload Profile Images" 
    ON storage.objects FOR INSERT 
    WITH CHECK (bucket_id = 'profile-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users Update Own Profile Images" ON storage.objects;
CREATE POLICY "Users Update Own Profile Images" 
    ON storage.objects FOR UPDATE 
    USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Users Delete Own Profile Images" ON storage.objects;
CREATE POLICY "Users Delete Own Profile Images" 
    ON storage.objects FOR DELETE 
    USING (bucket_id = 'profile-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- B. Attachments
DROP POLICY IF EXISTS "Public Read Attachments" ON storage.objects;
CREATE POLICY "Public Read Attachments" 
    ON storage.objects FOR SELECT 
    USING (bucket_id = 'attachments');

DROP POLICY IF EXISTS "Authenticated Users Upload Attachments" ON storage.objects;
CREATE POLICY "Authenticated Users Upload Attachments" 
    ON storage.objects FOR INSERT 
    WITH CHECK (bucket_id = 'attachments' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users Delete Own Attachments" ON storage.objects;
CREATE POLICY "Users Delete Own Attachments" 
    ON storage.objects FOR DELETE 
    USING (bucket_id = 'attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

-- C. Documents
DROP POLICY IF EXISTS "Users Read Own Documents" ON storage.objects;
CREATE POLICY "Users Read Own Documents" 
    ON storage.objects FOR SELECT 
    USING (
        bucket_id = 'documents' AND 
        (auth.uid()::text = (storage.foldername(name))[1] OR EXISTS (
            SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'DISPATCHER'
        ))
    );

DROP POLICY IF EXISTS "Authenticated Users Upload Documents" ON storage.objects;
CREATE POLICY "Authenticated Users Upload Documents" 
    ON storage.objects FOR INSERT 
    WITH CHECK (bucket_id = 'documents' AND auth.role() = 'authenticated');

-- D. Delivery Images (Proof of Delivery / Pickup)
DROP POLICY IF EXISTS "Public Read Delivery Images" ON storage.objects;
CREATE POLICY "Public Read Delivery Images" 
    ON storage.objects FOR SELECT 
    USING (bucket_id = 'delivery-images');

DROP POLICY IF EXISTS "Authenticated Users Upload Delivery Images" ON storage.objects;
CREATE POLICY "Authenticated Users Upload Delivery Images" 
    ON storage.objects FOR INSERT 
    WITH CHECK (bucket_id = 'delivery-images' AND auth.role() = 'authenticated');
