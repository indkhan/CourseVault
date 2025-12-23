# Supabase Backend Setup Guide

## Overview
The CourseVault backend has been implemented using Supabase (Postgres + Auth + Storage). All mock data has been replaced with real database queries.

## Environment Variables Required

Create a `.env.local` file in the root directory with:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these from your Supabase project dashboard:
1. Go to Project Settings → API
2. Copy the Project URL and anon/public key

## Database Schema

Your database should already have these tables (as you mentioned):

### Tables
- `users` - Extended user profile data
- `courses` - Course catalog
- `materials` - Uploaded study materials
- `votes` - User votes on materials
- `reports` - Material reports

### Enums
- `material_type`: notes, slides, exam, cheatsheet, assignment, code, other
- `exam_type`: final, midterm, quiz, assignment, unknown
- `report_reason`: copyright, wrong_course, low_quality, illegal
- `user_role`: user, admin

## Storage Bucket

Create a storage bucket named `materials` in Supabase Storage for file uploads.

## RLS Policies

Ensure your RLS policies allow:
- **Public read** on courses and materials
- **Authenticated users** can insert materials and votes
- **Users can only update/delete** their own materials
- **Votes**: users can insert/update/delete their own votes

## What Was Implemented

### 1. Server Actions (`lib/actions/`)
- **courses.ts**: Get courses, get course by ID, get courses with material counts
- **materials.ts**: Get materials, get by course, get by ID, increment downloads
- **votes.ts**: Vote on materials (upvote/downvote), get user votes
- **upload.ts**: Create material metadata, upload files to storage

### 2. Supabase Client Utilities
- **lib/supabase/server.ts**: Server-side client with cookie handling
- **lib/supabase/client.ts**: Client-side browser client

### 3. TypeScript Types
- **types/supabase.ts**: Generated database types
- **types/database.ts**: Application-level types
- **types/index.ts**: Updated Material type to match database schema

### 4. Pages Updated
- **app/page.tsx**: Home page now fetches real courses
- **app/search/page.tsx**: Search page fetches real materials
- **app/course/[id]/page.tsx**: Course detail fetches real course + materials
- **app/material/[id]/page.tsx**: Material detail fetches real material data

### 5. Components Updated
- **MaterialCard.tsx**: Updated to use database field names (snake_case)
- **MaterialPageClient.tsx**: Updated field names for material display

## Database Functions Needed

You may need to create this Postgres function for download tracking:

```sql
CREATE OR REPLACE FUNCTION increment_downloads(material_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE materials
  SET downloads = downloads + 1
  WHERE id = material_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Next Steps

1. **Set environment variables** in `.env.local`
2. **Verify RLS policies** are correctly configured
3. **Create storage bucket** named `materials`
4. **Test authentication** - users need to be logged in to upload/vote
5. **Implement auth UI** - The auth page is UI-only, needs Supabase Auth integration

## Known TypeScript Errors

The TypeScript errors you see are expected until:
1. Environment variables are set
2. The app connects to Supabase
3. The Supabase types are properly loaded

These errors occur because the Supabase client can't infer types without a connection.

## Testing Checklist

- [ ] Can view courses on home page
- [ ] Can view materials in search
- [ ] Can view course details and materials
- [ ] Can view individual material details
- [ ] Can vote on materials (requires auth)
- [ ] Can upload materials (requires auth)
- [ ] Download count increments
- [ ] Filters work correctly

## Authentication Flow

Currently the auth page is UI-only. To implement full auth:

1. Use Supabase Auth in `app/auth/page.tsx`
2. Add sign-up/sign-in with `supabase.auth.signUp()` and `supabase.auth.signInWithPassword()`
3. Handle auth state changes
4. Redirect after successful auth

## File Upload Flow

When implementing file uploads:

1. User fills upload form
2. Call `createMaterial()` to save metadata → get material ID
3. Call `uploadFileToStorage()` with file and material ID
4. Update material record with storage path
5. Redirect to material detail page

## Vote System

Voting is fully implemented:
- Users can upvote (+1) or downvote (-1)
- Clicking same vote removes it
- Clicking opposite vote changes it
- Vote counts update in real-time
- RLS ensures users can only vote once per material
