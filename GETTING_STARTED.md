# Getting Started with PDF Document Filler

Welcome! This guide will help you set up and start using the PDF Document Filler application in just a few minutes.

## Prerequisites

- Node.js 16+ installed
- A modern web browser (Chrome, Firefox, Safari, or Edge)

## Setup Steps

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Start the Application

The development server should start automatically, or you can run:

```bash
npm run dev
```

The app will open at `http://localhost:5173` (or similar)

That's it! No database setup, no environment variables, no cloud services needed.

## Quick Test

Once the app is running:

1. **Upload a PDF**
   - Go to the home page
   - Drag and drop any PDF file (or click to browse)
   - The PDF will be stored locally in your browser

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
│   │   ├── indexedDB.ts  # IndexedDB manager
│   │   ├── database.ts   # Database operations
│   │   └── pdfUtils.ts   # PDF manipulation
│   ├── types/            # TypeScript types
│   │   └── index.ts
│   └── App.tsx           # Main app with routing
├── FEATURES.md           # Feature documentation
└── SETUP.md              # Detailed setup guide
```

## Available Commands

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
npm run typecheck  # Check TypeScript types
```

## How It Works

### Local Storage
All data is stored locally in your browser using IndexedDB:
- PDF documents and their contents
- Field placements and values
- Saved signatures and initials

Data persists across browser sessions but is tied to your specific browser and device. No data leaves your computer.

### Privacy
Since everything runs locally:
- No server-side processing
- No cloud storage
- No data transmission
- Your documents stay on your device

## Need Help?

1. **Application not loading?**
   - Ensure Node.js 16+ is installed
   - Run `npm install` again
   - Try deleting `node_modules` and reinstalling

2. **PDF not loading?**
   - Try a different PDF file
   - Check file size (under 10MB recommended)
   - Ensure PDF is not password-protected

3. **Data not persisting?**
   - Don't use private/incognito mode
   - Ensure IndexedDB is enabled in your browser
   - Check Developer Tools > Application > IndexedDB

4. **Signatures not saving?**
   - Clear browser cache and reload
   - Check browser console for errors
   - Verify IndexedDB is working properly

5. **Build errors?**
   - Run `npm install` again
   - Check Node.js version (16+ required)
   - Delete `node_modules` and reinstall if needed

## Feature Overview

This app lets you:

- ✅ Upload PDF documents
- ✅ Add fillable fields (signature, initials, text, date)
- ✅ Create signatures by drawing, typing, or uploading
- ✅ Reuse saved signatures across multiple fields
- ✅ Fill all fields in the document
- ✅ Download completed PDF with fields flattened
- ✅ All data stored locally in your browser

## Browser Requirements

Works in all modern browsers that support:
- IndexedDB
- Canvas API
- FileReader API
- Crypto API

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Next Steps

1. Read `FEATURES.md` for a complete feature list
2. Read `SETUP.md` for detailed usage instructions
3. Try uploading and filling a sample PDF
4. Explore the signature creation options
5. Test the download functionality

## Documentation

- `GETTING_STARTED.md` (this file) - Quick start guide
- `FEATURES.md` - Complete feature documentation
- `SETUP.md` - Detailed setup and usage guide
- `README.md` - Project overview

Enjoy using the PDF Document Filler!
