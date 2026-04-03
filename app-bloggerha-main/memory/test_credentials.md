# Bloggerha Admin Dashboard - Test Credentials

## Admin Account Setup

### Method 1: Promote Existing User to Admin (RECOMMENDED)
1. Register a new account via the mobile app or web with username: `tiamstyle.uk`
2. After registration, run this SQL in Supabase SQL Editor:
```sql
UPDATE public.profiles 
SET role = 'admin', status = 'approved' 
WHERE username = 'tiamstyle.uk';
```

### Method 2: Use the promote_to_admin Function
After the user `tiamstyle.uk` registers, run:
```sql
SELECT promote_to_admin('tiamstyle.uk');
```

## Admin Login
- **Username**: `tiamstyle.uk`
- **Password**: `Mflove2314@` (Set during registration)
- **Access URL**: `/dashboard/admin`

## Important Notes
- Admin role is managed via `profiles.role = 'admin'`
- Only users with `role = 'admin'` can access admin routes
- Admin dashboard uses dark/gold theme (black background, gold accents, white text)
- All admin operations use real Supabase queries (no mock data)

## Test Bloggers/Businesses
After SQL migration, you can create test accounts via the mobile app registration flow.
Approve them via the admin dashboard at `/dashboard/admin/pending-bloggers` or `/dashboard/admin/pending-businesses`.

