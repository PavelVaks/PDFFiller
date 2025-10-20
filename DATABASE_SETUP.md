# Database Setup Instructions

To use this PDF Document Filler application, you need to set up the Supabase database tables first.

## Quick Setup (Recommended)

1. Open your Supabase Dashboard: https://supabase.com/dashboard
2. Navigate to your project: `0ec90b57d6e95fcbda19832f`
3. Go to **SQL Editor** (left sidebar)
4. Click **New Query**
5. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
6. Paste into the SQL Editor
7. Click **Run** or press `Cmd/Ctrl + Enter`

That's it! Your database is now ready to use.

## What Gets Created

The migration creates three tables:

### 1. documents
Stores uploaded PDF documents with metadata
- Tracks document name, file data, page count
- Associates with session ID for anonymous users

### 2. placeholders
Stores field definitions (signature, initials, text, date)
- Links to parent document
- Stores position, size, and type
- Tracks filled status and values

### 3. saved_signatures
Stores user signatures and initials for reuse
- Links to user session
- Stores image data as base64
- Enables quick signature reuse

## Security (RLS Policies)

The migration enables Row Level Security with open policies for the MVP:
- Anyone can create, read, update, and delete documents
- Anyone can manage placeholders
- Anyone can save and reuse signatures

**Note**: These policies are intentionally permissive for the MVP. For production, implement proper authentication and restrict access based on user ownership.

## Verification

After running the migration, verify the tables were created:

1. In Supabase Dashboard, go to **Table Editor**
2. You should see three tables:
   - `documents`
   - `placeholders`
   - `saved_signatures`

## Troubleshooting

### "relation already exists" errors
This is normal if you've run the migration before. The `IF NOT EXISTS` clauses prevent errors on re-runs.

### Permission errors
Ensure you're using the SQL Editor as an authenticated user in your Supabase project.

### Tables not appearing
- Refresh the Table Editor page
- Check for any error messages in the SQL Editor
- Verify you're in the correct Supabase project

## Next Steps

Once the database is set up:
1. Start the development server (it starts automatically)
2. Open the application in your browser
3. Upload a PDF to test the functionality
4. Add fields, fill them, and download the completed PDF

Enjoy using the PDF Document Filler!
