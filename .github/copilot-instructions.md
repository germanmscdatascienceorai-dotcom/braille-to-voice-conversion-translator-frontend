# Copilot Instructions for Braille-to-Voice Conversion Frontend

## Project Overview
This is a React frontend for a Braille-to-Voice conversion application. Users upload Braille document images, which are scanned and converted to speech in Sinhala or English languages.

## Architecture & Component Structure

### Core Structure
- **Single-page React app** (Create React App) with minimal complexity
- **One main feature component**: [BrailleTranslator](src/components/BrailleTranslator/index.js) - handles entire workflow
- **Entrypoint**: [App.js](src/App.js) - simple wrapper that renders BrailleTranslator
- **Styling**: Bootstrap classes (hardcoded in JSX) + custom CSS in [styles.css](src/components/BrailleTranslator/styles.css) and [App.css](src/App.css)

### Backend Integration
- **API Base URL**: `http://localhost:8080` (hardcoded in BrailleTranslator)
- **Key Endpoints**:
  - `POST /api/brailleapplication/uploadFile` - Accepts multipart FormData with field name `uploadfile`
  - `POST /api/brailleapplication/scan` - Triggers image scanning (no payload required)
  - `POST /api/brailleapplication/listen/{language}` - Initiates text-to-speech (language: "Sinhala" or "English")
- **Error Handling**: Fetch-based with basic status checks (throws on non-2xx responses)

## User Workflow
Users complete three sequential steps:
1. **Upload** - File input accepts image/* only, creates object URL preview
2. **Scan** - POST to scan endpoint (disabled until file selected)
3. **Listen** - Language selection (radio buttons) + TTS conversion (disabled until file selected)

## State Management & Patterns

### BrailleTranslator Component State
```javascript
const [file, setFile] = useState(null);           // User's selected file
const [previewUrl, setPreviewUrl] = useState(null); // Blob URL for preview
const [language, setLanguage] = useState('Sinhala'); // TTS language choice
const [status, setStatus] = useState('');          // User feedback text
const [showPopup, setShowPopup] = useState(false);  // Success notification
const [popupMessage, setPopupMessage] = useState(''); // Popup message content
```

### Key Patterns
- **Cleanup**: useEffect hook revokes preview URL on unmount to prevent memory leaks
- **Async Operations**: Each handler (`handleFileChange`, `handleScan`, `handleListen`) follows: set status → try fetch → catch error → update status
- **User Feedback**: Status messages appear inline; success triggered via auto-dismissing popup (3-second timeout)
- **Disabled States**: Buttons disabled until `file` is set (prevents invalid operations)

## Development Workflow

### Build & Test
- `npm start` - Dev server at http://localhost:3000 (auto-reloads on changes)
- `npm test` - Jest in watch mode (uses [setupTests.js](src/setupTests.js))
- `npm run build` - Production build (output: `build/` directory)

### Backend Dependency
Backend must run at `http://localhost:8080` for frontend to function. CORS must be configured to allow requests from localhost:3000.

## Conventions & Best Practices

1. **Component Organization**: One-file components in feature directories (e.g., `BrailleTranslator/index.js` with colocated `styles.css`)
2. **API Error Handling**: Always check `res.ok` before parsing response; display error messages to users via status text
3. **Resource Cleanup**: Always revoke blob URLs when replacing or unmounting (`URL.revokeObjectURL()`)
4. **CSS**: Mix Bootstrap utility classes with custom CSS for layout-specific styling
5. **Language Support**: Currently hardcoded to Sinhala/English; add new languages by extending radio button group and language parameter

## Package & Dependencies
- **React 19.2.4** - Core framework
- **react-scripts 5.0.1** - Build tooling (Create React App)
- **react-toastify 11.0.5** - Notification library (imported but not currently used in BrailleTranslator)
- **@testing-library/react 16.3.2** - Component testing

## Adding New Features
- **New UI Sections**: Add divs/rows in BrailleTranslator's return statement following Bootstrap grid pattern
- **New Endpoints**: Update `API_BASE_URL` logic if multi-server deployment needed; add new handlers following the `try/catch + status update` pattern
- **New Languages**: Add radio button option + extend language selection logic
