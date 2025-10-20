# PDF Document Filler - Setup Guide

This application allows users to upload PDF documents, add fillable fields (signatures, initials, text, dates), fill them out, and download the completed PDF with all fields flattened.

## Features

- **PDF Upload & Viewing**: Drag-and-drop or click to upload PDF documents
- **Add Fields**: Place signature, initial, text, and date fields anywhere on the PDF
- **Sign Documents**: Draw, type, or upload signatures and initials
- **Reuse Signatures**: Saved signatures can be reused across multiple fields
- **Fill Fields**: Fill all placeholders with appropriate content
- **Download Completed PDF**: Export flattened PDF with all fields embedded
- **Share Documents**: Generate shareable links for others to fill documents
- **Persistent Storage**: Documents and progress saved to Supabase

## Database Setup

The application uses Supabase for data persistence. The database schema needs to be initialized.

### Option 1: Manual Setup via Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy the contents of `supabase/migrations/001_initial_schema.sql`
4. Paste and execute in the SQL Editor

### Option 2: Using Supabase CLI (if available)

```bash
supabase db push
```

## Environment Variables

The `.env` file already contains your Supabase configuration:

```
VITE_SUPABASE_URL=https://0ec90b57d6e95fcbda19832f.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

## Usage

### 1. Upload a PDF Document

- Navigate to the home page
- Drag and drop a PDF file or click to browse
- The document will be uploaded and you'll be redirected to the editor

### 2. Add Fields to the PDF (Edit Mode)

- Click on the field type buttons in the toolbar:
  - **Signature**: For full signatures
  - **Initials**: For initials
  - **Text**: For general text input
  - **Date**: For date fields
- Click anywhere on the PDF to place the field
- Delete fields by clicking the X button on each placeholder
- Click "Fill Fields" when ready to complete the document

### 3. Fill the Document (Fill Mode)

- Click on any empty placeholder to fill it
- For signatures/initials:
  - **Draw**: Draw your signature on a canvas
  - **Type**: Type your name in a signature font
  - **Upload**: Upload an image of your signature
  - **Saved**: Select from previously saved signatures
- For text fields: Enter the desired text
- For date fields: Select a date or use today's date
- Track progress with the completion counter

### 4. Share the Document

- Click the "Share" button in Fill Mode
- Copy the generated link
- Anyone with the link can fill the document
- Note: This is a demo feature - all users can access any document

### 5. Download Completed PDF

- Complete all required fields
- Click "Download PDF"
- The PDF will be generated with all fields flattened and embedded
- Save the completed document to your device

## Application Structure

```
src/
├── components/
│   ├── PDFUpload.tsx           # File upload component
│   ├── PDFViewer.tsx            # PDF rendering with zoom/navigation
│   ├── PlaceholderItem.tsx      # Individual field component
│   ├── SignatureModal.tsx       # Signature creation interface
│   ├── FieldEditorModal.tsx     # Text/date field editor
│   └── DocumentEditor.tsx       # Main editor with edit/fill modes
├── pages/
│   ├── Home.tsx                 # Landing page with upload
│   ├── EditDocument.tsx         # Document editing page
│   └── FillDocument.tsx         # Document filling page
├── lib/
│   ├── supabase.ts             # Supabase client setup
│   ├── database.ts             # Database operations
│   └── pdfUtils.ts             # PDF manipulation utilities
├── types/
│   └── index.ts                # TypeScript type definitions
└── App.tsx                     # Main app with routing

supabase/
└── migrations/
    └── 001_initial_schema.sql  # Database schema
```

## Technologies Used

- **React 18**: UI framework
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling
- **React Router**: Navigation
- **React PDF**: PDF rendering
- **pdf-lib**: PDF manipulation and field flattening
- **Supabase**: Backend database and storage
- **Lucide React**: Icons

## Session Management

The application uses browser localStorage to create anonymous sessions. Each user gets a unique `session_id` that persists documents and saved signatures across page reloads. This allows for a seamless experience without requiring authentication.

## Troubleshooting

### PDF Not Loading
- Ensure the PDF is valid and not corrupted
- Check browser console for errors
- Try a different PDF file

### Database Errors
- Verify Supabase credentials in `.env`
- Ensure database migration has been applied
- Check Supabase dashboard for table existence

### Signatures Not Saving
- Clear browser cache and localStorage
- Check network tab for failed requests
- Verify RLS policies in Supabase

### Download Not Working
- Ensure all fields are filled
- Check browser console for errors
- Try with a smaller PDF file first

## Future Enhancements

Potential improvements for production use:

1. **User Authentication**: Add proper user accounts
2. **Access Control**: Restrict document access by owner/signer
3. **Email Notifications**: Send signing requests via email
4. **Audit Trail**: Track who signed what and when
5. **Templates**: Save document templates for reuse
6. **Bulk Operations**: Sign multiple documents at once
7. **Mobile App**: Native iOS/Android applications
8. **E-Signature Compliance**: Add legal compliance features

## Support

For issues or questions, check:
- Browser console for error messages
- Supabase dashboard for database issues
- Network tab for API failures
