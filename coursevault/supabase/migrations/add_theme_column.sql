-- Migration: Add theme column to users table
-- Run this in Supabase SQL Editor

-- Add theme column with allowed values: 'light', 'dark', 'system'
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS theme TEXT 
CHECK (theme IN ('light', 'dark', 'system'));

-- Set default theme to 'system' for existing users (optional)
UPDATE public.users 
SET theme = 'system' 
WHERE theme IS NULL;

-- Add comment for documentation
COMMENT ON COLUMN public.users.theme IS 'User theme preference: light, dark, or system';
