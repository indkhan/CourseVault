# Authentication Implementation Guide

## Overview
Complete authentication flow implemented with:
- ✅ Email + Password authentication
- ✅ Email Magic Link (passwordless)
- ✅ Email domain restriction (@uni-saarland.de only)
- ✅ Client and server-side validation
- ✅ Automatic public.users sync via SQL trigger

---

## Authentication Methods

### 1. Email + Password
**Sign Up**:
- User enters email (@uni-saarland.de), password (8+ chars), optional name
- Server validates email domain
- Calls `supabase.auth.signUp({ email, password })`
- SQL trigger automatically creates `public.users` row

**Sign In**:
- User enters email + password
- Server validates email domain
- Calls `supabase.auth.signInWithPassword({ email, password })`
- Redirects to home page on success

### 2. Magic Link (Passwordless)
- User enters email (@uni-saarland.de)
- Server validates email domain
- Calls `supabase.auth.signInWithOtp({ email })`
- User receives email with magic link
- Clicking link authenticates and redirects to home

---

## Email Domain Restriction

**Allowed**: Only `@uni-saarland.de` emails

**Validation**:
1. **Client-side** (`app/auth/page.tsx`):
   - Instant feedback in UI
   - Shows error before form submission

2. **Server-side** (`lib/actions/auth.ts`):
   - All auth actions validate email domain
   - Returns error if domain doesn't match
   - Prevents bypassing client validation

**Error Message**: "Only @uni-saarland.de emails are allowed"

---

## Files Created/Modified

### Created
- ✅ `lib/actions/auth.ts` - Server actions for authentication
- ✅ `app/auth/callback/route.ts` - OAuth callback handler
- ✅ `components/UserNav.tsx` - User navigation with login/logout
- ✅ `AUTH_IMPLEMENTATION.md` (this file)

### Modified
- ✅ `app/auth/page.tsx` - Full authentication UI with both methods
- ✅ `components/layout/Header.tsx` - Integrated UserNav component

---

## Authentication Flow

### Sign Up Flow
1. User visits `/auth`
2. Clicks "Register" tab
3. Chooses "Password" or "Magic Link" method
4. Enters email (validated for @uni-saarland.de)
5. If password: enters password + confirm password
6. Submits form
7. Server validates email domain
8. Calls Supabase Auth
9. SQL trigger creates `public.users` row automatically
10. Redirects to home page (password) or shows "Check email" (magic link)

### Sign In Flow
1. User visits `/auth`
2. "Login" tab is default
3. Chooses "Password" or "Magic Link" method
4. Enters email (validated for @uni-saarland.de)
5. If password: enters password
6. Submits form
7. Server validates and authenticates
8. Redirects to home page

### Magic Link Flow
1. User chooses "Magic Link" method
2. Enters email
3. Clicks "Send magic link"
4. Server sends OTP email via Supabase
5. UI shows "Check your email" confirmation
6. User clicks link in email
7. Redirected to `/auth/callback` route
8. Session exchanged and user redirected to home

### Logout Flow
1. User clicks "Logout" in header
2. Calls `signOut()` server action
3. Supabase session cleared
4. Redirects to home page
5. Header updates to show "Login" button

---

## Server Actions

### `lib/actions/auth.ts`

**`signUpWithPassword(email, password, displayName?)`**
- Validates email domain
- Validates password length (8+ chars)
- Creates user in Supabase Auth
- Sets display_name in user metadata
- Returns `{ success: boolean, error?: string }`

**`signInWithPassword(email, password)`**
- Validates email domain
- Authenticates with Supabase
- Returns `{ success: boolean, error?: string }`

**`signInWithMagicLink(email)`**
- Validates email domain
- Sends OTP email via Supabase
- Returns `{ success: boolean, error?: string }`

**`signOut()`**
- Signs out user
- Redirects to home page

**`getCurrentUser()`**
- Returns current authenticated user or null

---

## UI Components

### `app/auth/page.tsx`
**Features**:
- Login/Register tabs
- Password/Magic Link method toggle
- Email validation with domain restriction
- Password validation (8+ chars)
- Confirm password matching
- Loading states with spinner
- Error display
- "Check your email" confirmation for magic link

**States**:
1. Initial form (login/register + method selection)
2. Loading (during authentication)
3. Error (validation or auth failure)
4. Magic link sent (confirmation screen)

### `components/UserNav.tsx`
**Features**:
- Shows "Login" button when not authenticated
- Shows user icon + "Logout" button when authenticated
- Listens to auth state changes
- Auto-updates on login/logout

---

## Password Requirements

- **Minimum**: 8 characters
- **Validation**: Client-side and server-side
- **Security**: Handled by Supabase (bcrypt hashing)
- **No custom hashing**: Supabase manages all password security

---

## Error Handling

### Client-Side Errors
- Empty email
- Invalid email domain
- Password too short
- Passwords don't match (register)

### Server-Side Errors
- Invalid email domain (double-check)
- User not found
- Wrong password
- Email already exists (sign up)
- Network errors
- Supabase errors

All errors displayed in red error box above submit button.

---

## Redirect Behavior

**After successful authentication**:
- Default: Redirect to home page (`/`)
- Future: Can implement redirect to original page if user was trying to access protected route

**After logout**:
- Always redirect to home page (`/`)

---

## Session Management

**Storage**: Cookies (managed by Supabase SSR)
- Server-side: `lib/supabase/server.ts` reads cookies
- Client-side: `lib/supabase/client.ts` manages browser session

**No manual storage**: 
- ❌ No localStorage
- ❌ No sessionStorage
- ✅ Cookies only (secure, httpOnly)

---

## Security Features

### Email Domain Restriction
- ✅ Client-side validation (instant feedback)
- ✅ Server-side validation (security)
- ✅ Cannot be bypassed

### Password Security
- ✅ Minimum 8 characters
- ✅ Bcrypt hashing by Supabase
- ✅ Secure password reset (via magic link)

### Session Security
- ✅ HttpOnly cookies
- ✅ Secure flag in production
- ✅ SameSite protection

### RLS Integration
- ✅ Auth trigger creates `public.users` row
- ✅ RLS policies work correctly
- ✅ User ID matches between `auth.users` and `public.users`

---

## Testing Checklist

### Sign Up (Password)
- [ ] Enter @uni-saarland.de email → success
- [ ] Enter other domain → error shown
- [ ] Password < 8 chars → error shown
- [ ] Passwords don't match → error shown
- [ ] Valid signup → redirects to home
- [ ] Check `public.users` table → row created
- [ ] Check `auth.users` table → user exists

### Sign In (Password)
- [ ] Correct email + password → success
- [ ] Wrong password → error shown
- [ ] Non-existent user → error shown
- [ ] Other domain → error shown

### Magic Link
- [ ] Enter @uni-saarland.de email → "Check email" shown
- [ ] Other domain → error shown
- [ ] Click link in email → authenticated and redirected
- [ ] Check `public.users` table → row created (if new user)

### Logout
- [ ] Click logout → redirected to home
- [ ] Header shows "Login" button
- [ ] Cannot access protected routes

### UI States
- [ ] Loading spinner shows during auth
- [ ] Error messages display correctly
- [ ] Method toggle works (Password ↔ Magic Link)
- [ ] Mode toggle works (Login ↔ Register)
- [ ] Form clears on mode/method change

---

## Supabase Configuration

### Auth Settings (in Supabase Dashboard)

**Email Templates**:
- Customize magic link email template
- Set sender name and email

**Site URL**:
- Development: `http://localhost:3000`
- Production: Your production URL

**Redirect URLs** (allowed):
- `http://localhost:3000/auth/callback`
- `https://yourdomain.com/auth/callback`

**Email Auth**:
- ✅ Enable email provider
- ✅ Enable email confirmations (optional)
- ✅ Enable magic links

---

## Admin Role

**Not handled by auth flow**:
- Auth creates users with `role = 'user'`
- Admin assignment is manual
- See `BACKEND_FIXES.md` for admin setup

**To create admin**:
1. User signs up normally
2. Go to Supabase Dashboard → Table Editor → `public.users`
3. Find user by email
4. Change `role` from `'user'` to `'admin'`

---

## Troubleshooting

### "Only @uni-saarland.de emails allowed" error
- Check email ends with exactly `@uni-saarland.de`
- Case-insensitive validation

### Magic link not received
- Check spam folder
- Verify email provider settings in Supabase
- Check Supabase logs for email delivery

### User not created in public.users
- Verify SQL trigger is applied (`auth_users_trigger.sql`)
- Check Supabase logs for trigger errors
- Manually check `auth.users` table

### Session not persisting
- Check cookies are enabled
- Verify environment variables are set
- Restart dev server after env changes

### TypeScript errors
- Expected until environment variables are set
- Will resolve once connected to Supabase

---

## Production Deployment

### Before deploying:
- [ ] Set environment variables in production
- [ ] Configure allowed redirect URLs in Supabase
- [ ] Set production site URL in Supabase
- [ ] Customize email templates
- [ ] Test auth flow in production
- [ ] Verify SQL trigger is applied
- [ ] Test email delivery

### Environment Variables (Production):
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

---

## What Was NOT Implemented (As Requested)

- ❌ OAuth providers (Google, GitHub, etc.)
- ❌ Phone authentication
- ❌ Social login
- ❌ Anonymous auth
- ❌ Profile pages
- ❌ Password reset UI (use magic link instead)
- ❌ Email verification requirement
- ❌ Two-factor authentication

---

## Future Enhancements (Optional)

- Add password reset flow
- Add email verification requirement
- Add "Remember me" option
- Add protected route middleware
- Add redirect to original page after login
- Add user profile page
- Add account settings page
