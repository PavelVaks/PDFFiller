# PDF Document Filler - AI Context

## What This Is
Privacy-focused web app for filling PDF forms. Upload PDFs, add fields (signature/text/date), fill them, download. Everything runs in-browser using IndexedDB - no backend.

**Stack**: React 18 + TypeScript + Vite + Tailwind CSS  
**Routes**: `/` (upload) → `/edit/:id` (add fields) → `/fill/:id` (fill fields)

## Quick Start
```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build
npm run lint         # ESLint
npm run typecheck    # TypeScript check
```

No env vars or database setup needed. PDF worker auto-copied from `node_modules/pdfjs-dist/build/` to `public/`.

## Architecture

### Key Libraries
- **react-router-dom** - Routing
- **react-pdf** + **pdfjs-dist** - PDF viewing
- **pdf-lib** - PDF generation/manipulation
- **lucide-react** - Icons
- **Tailwind CSS** - Styling

### File Structure
```
src/
├── App.tsx                  # Router setup
├── main.tsx                 # Entry point, DB init
├── components/
│   ├── DocumentEditor.tsx   # Main editor (shared Edit/Fill)
│   ├── PDFViewer.tsx        # PDF rendering
│   ├── PlaceholderItem.tsx  # Field overlay
│   ├── SignatureModal.tsx   # Create signatures
│   └── PDFUpload.tsx        # Upload UI
├── pages/
│   ├── Home.tsx            # Upload page
│   ├── EditDocument.tsx    # Add/remove fields
│   └── FillDocument.tsx    # Fill field values
├── lib/
│   ├── indexedDB.ts        # Low-level DB wrapper
│   ├── database.ts         # High-level DB API
│   └── pdfUtils.ts         # PDF manipulation
└── types/index.ts          # TypeScript definitions
```

### IndexedDB Schema
**Database**: `PDFFormFillerDB` (v3)
- **documents**: PDF files (Uint8Array), metadata
- **placeholders**: Field definitions (type, position, size, page)
- **fieldValues**: Field values (text, signatures, dates)
- **signatures**: Reusable signature images (base64)

### Core Types
```typescript
PlaceholderType = 'signature' | 'initials' | 'text' | 'date' | 'checkbox'
Document: { id, name, file_data, page_count, ... }
Placeholder: { id, document_id, type, page_number, x, y, width, height, value?, is_filled, ... }
```

## Development Conventions

### Code Style
- **Functional components** with hooks (no classes)
- **TypeScript strict mode** - explicit typing for props/state
- **Naming**: PascalCase components/types, camelCase functions/vars
- **Component structure**: Imports → Types → State → Effects → Handlers → JSX → Export
- **Tailwind classes** over custom CSS
- **Async/await** for DB operations with try-catch

### Field Colors (Tailwind)
- Signature: Blue (`bg-blue-100`, `border-blue-500`)
- Initials: Green (`bg-green-100`, `border-green-500`)
- Text: Orange (`bg-orange-100`, `border-orange-500`)
- Date: Purple (`bg-purple-100`, `border-purple-500`)

### State Management
- No Redux/Zustand - local state + IndexedDB
- Use `useState` for local state, `useEffect` for side effects
- Use `useNavigate`/`useParams` from react-router
- Database access via `lib/database.ts` functions

### Database Pattern
```typescript
// main.tsx: Initialize once on app load
await dbManager.initialize()

// Components: Use high-level API
import { getDocument, saveDocument } from './lib/database'
try {
  const doc = await getDocument(id)
} catch (error) {
  console.error('Failed:', error)
}
```

## Common Tasks

### Add New Field Type
1. Update `PlaceholderType` in `src/types/index.ts`
2. Add color scheme in `PlaceholderItem.tsx`
3. Update input modal (or create new)
4. Update PDF generation in `pdfUtils.ts`

### Modify DB Schema
1. Increment `DB_VERSION` in `src/lib/indexedDB.ts`
2. Add migration logic in `onupgradeneeded`
3. Update TypeScript interfaces
4. Test with existing data

### Debug IndexedDB
- Chrome DevTools → Application → IndexedDB → PDFFormFillerDB
- Check console for `[IndexedDB]` logs
- Clear if corrupted: `indexedDB.deleteDatabase('PDFFormFillerDB')`

## Key Constraints
- **No backend** - everything browser-local
- **No auth/cloud** - share links only work same browser
- **Large PDFs** (>10MB) may slow down
- **No automated tests** - manual testing only
- **Browser storage quota** varies (~50-100MB)

## Important Files
- `vite.config.ts` - PDF worker copy plugin
- `src/main.tsx` - DB initialization
- `src/lib/indexedDB.ts` - DB version/schema
- `src/lib/pdfUtils.ts` - PDF flattening logic
- `src/components/DocumentEditor.tsx` - Main UI
