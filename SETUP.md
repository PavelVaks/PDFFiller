# PDF Document Filler - Setup Guide

This application allows users to upload PDF documents, add fillable fields (signatures, initials, text, dates), fill them out, and download the completed PDF with all fields flattened.

## Features

- **PDF Upload & Viewing**: Drag-and-drop or click to upload PDF documents
- **Add Fields**: Place signature, initial, text, and date fields anywhere on the PDF
- **Sign Documents**: Draw, type, or upload signatures and initials
- **Reuse Signatures**: Saved signatures can be reused across multiple fields
- **Fill Fields**: Fill all placeholders with appropriate content
- **Download Completed PDF**: Export flattened PDF with all fields embedded
- **Local Storage**: All documents and data stored locally in your browser using IndexedDB

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to the provided local URL (usually `http://localhost:5173`)

That's it! No database configuration or environment variables needed.

## Usage

### 1. Upload a PDF Document

- Navigate to the home page
- Drag and drop a PDF file or click to browse
- The document will be stored locally and you'll be redirected to the editor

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
- Note: Since data is stored locally, sharing works only if the recipient has access to the same browser/device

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
│   ├── indexedDB.ts            # IndexedDB manager
│   ├── database.ts             # Database operations
│   └── pdfUtils.ts             # PDF manipulation utilities
├── types/
│   └── index.ts                # TypeScript type definitions
└── App.tsx                     # Main app with routing
```

## Technologies Used

- **React 18**: UI framework
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling
- **React Router**: Navigation
- **React PDF**: PDF rendering
- **pdf-lib**: PDF manipulation and field flattening
- **IndexedDB**: Local browser storage
- **Lucide React**: Icons

## Local Storage

The application uses IndexedDB to store all data locally in your browser:
- Documents and their PDF files
- Field placements and values
- Saved signatures and initials

Data persists across browser sessions but is tied to your specific browser and device. Clearing browser data will remove all stored documents.

## Troubleshooting

### PDF Not Loading
- Ensure the PDF is valid and not corrupted
- Check browser console for errors
- Try a different PDF file

### Data Not Persisting
- Ensure you're not in private/incognito mode
- Check that IndexedDB is enabled in your browser
- Try clearing browser cache and reloading

### Signatures Not Saving
- Clear browser cache
- Check browser console for errors
- Verify IndexedDB is working (check Developer Tools > Application > IndexedDB)

### Download Not Working
- Ensure all fields are filled
- Check browser console for errors
- Try with a smaller PDF file first

## Browser Compatibility

The application works in all modern browsers that support:
- IndexedDB
- Canvas API
- FileReader API

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

Potential improvements for production use:

1. **Cloud Storage**: Add optional cloud backup
2. **User Authentication**: Add accounts for multi-device sync
3. **Access Control**: Share documents with specific users
4. **Email Notifications**: Send signing requests via email
5. **Audit Trail**: Track who signed what and when
6. **Templates**: Save document templates for reuse
7. **Bulk Operations**: Sign multiple documents at once
8. **Mobile App**: Native iOS/Android applications

## Support

For issues or questions:
- Check the browser console for error messages
- Verify IndexedDB is enabled in your browser
- Ensure you're using a supported browser version
