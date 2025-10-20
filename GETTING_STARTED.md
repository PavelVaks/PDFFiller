# Getting Started with PDF Document Filler

Welcome! This guide will help you set up and start using the PDF Document Filler application in just a few minutes.

## Prerequisites

- Node.js 16+ installed
- A Supabase account (free tier works great)
- A modern web browser (Chrome, Firefox, Safari, or Edge)

## Setup Steps

### Step 1: Install Dependencies

Dependencies are already installed, but if needed:

```bash
npm install
```

### Step 2: Configure Supabase

Your Supabase credentials are already in the `.env` file:

```
VITE_SUPABASE_URL=https://0ec90b57d6e95fcbda19832f.supabase.co
VITE_SUPABASE_ANON_KEY=<your-key>
```

### Step 3: Initialize Database

**Important**: You must set up the database before using the app.

#### Option A: Via Supabase Dashboard (Easiest)

1. Go to: https://supabase.com/dashboard/project/0ec90b57d6e95fcbda19832f
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**
4. Open the file `supabase/migrations/001_initial_schema.sql`
5. Copy all contents and paste into the SQL Editor
6. Click **Run** (or press Cmd/Ctrl + Enter)
7. You should see "Success. No rows returned"

#### Option B: Via Supabase CLI (If Installed)

```bash
supabase db push
```

#### Verify Database Setup

1. In Supabase Dashboard, go to **Table Editor**
2. You should see three new tables:
   - `documents`
   - `placeholders`
   - `saved_signatures`

### Step 4: Start the Application

The development server should already be running automatically.

If you need to start it manually:

```bash
npm run dev
```

The app will open at `http://localhost:5173` (or similar)

## Quick Test

Once the app is running and the database is set up:

1. **Upload a PDF**
   - Go to the home page
   - Drag and drop any PDF file (or click to browse)
   - Wait for upload to complete

2. **Add Fields**
   - Click on a field type button (Signature, Initials, Text, or Date)
   - Click anywhere on the PDF to place the field
   - Add multiple fields as needed
   - Delete fields by clicking the X button

3. **Fill Fields**
   - Click "Fill Fields" button
   - Click on each empty field to fill it
   - For signatures: Draw, type, or upload
   - For text: Type your text
   - For dates: Select a date or use today

4. **Download**
   - Complete all fields (watch the progress counter)
   - Click "Download PDF"
   - Open the downloaded PDF to verify all fields are embedded

## Project Structure

```
pdf-document-filler/
├── src/
│   ├── components/        # React components
│   │   ├── PDFUpload.tsx
│   │   ├── PDFViewer.tsx
│   │   ├── PlaceholderItem.tsx
│   │   ├── SignatureModal.tsx
│   │   ├── FieldEditorModal.tsx
│   │   └── DocumentEditor.tsx
│   ├── pages/            # Page components
│   │   ├── Home.tsx
│   │   ├── EditDocument.tsx
│   │   └── FillDocument.tsx
│   ├── lib/              # Utilities
│   │   ├── supabase.ts   # Supabase client
│   │   ├── database.ts   # Database operations
│   │   └── pdfUtils.ts   # PDF manipulation
│   ├── types/            # TypeScript types
│   │   └── index.ts
│   └── App.tsx           # Main app with routing
├── supabase/
│   └── migrations/       # Database schema
│       └── 001_initial_schema.sql
├── DATABASE_SETUP.md     # Database setup guide
├── FEATURES.md           # Feature documentation
└── SETUP.md             # Detailed setup guide
```

## Available Commands

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
npm run typecheck  # Check TypeScript types
```

## Need Help?

1. **Database not working?**
   - See `DATABASE_SETUP.md` for detailed instructions
   - Verify tables exist in Supabase Table Editor
   - Check browser console for errors

2. **PDF not loading?**
   - Try a different PDF file
   - Check file size (under 10MB recommended)
   - Ensure PDF is not password-protected

3. **Signatures not saving?**
   - Clear browser localStorage
   - Check Supabase connection
   - Verify database migration ran successfully

4. **Build errors?**
   - Run `npm install` again
   - Delete `node_modules` and `package-lock.json`, then reinstall
   - Check Node.js version (16+ required)

## Feature Overview

This app lets you:

- ✅ Upload PDF documents
- ✅ Add fillable fields (signature, initials, text, date)
- ✅ Create signatures by drawing, typing, or uploading
- ✅ Reuse saved signatures across multiple fields
- ✅ Fill all fields in the document
- ✅ Download completed PDF with fields flattened
- ✅ Share documents via links (demo feature)
- ✅ Persist documents and signatures in Supabase

## Next Steps

1. Read `FEATURES.md` for a complete feature list
2. Read `SETUP.md` for advanced configuration
3. Try uploading and filling a sample PDF
4. Explore the signature creation options
5. Test the shareable link feature

## Documentation

- `GETTING_STARTED.md` (this file) - Quick start guide
- `DATABASE_SETUP.md` - Database initialization help
- `FEATURES.md` - Complete feature documentation
- `SETUP.md` - Detailed setup and usage guide

Enjoy using the PDF Document Filler! 🎉
