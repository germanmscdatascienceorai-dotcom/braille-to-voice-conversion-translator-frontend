// Import React hooks for state management and lifecycle management
import React, { useState, useEffect } from 'react';
// Import custom styles for this component
import './styles.css';

// Define the base URL for all API requests to the backend server
const API_BASE_URL = 'http://localhost:8080';

// Main component for Braille translation and text-to-speech functionality
export default function BrailleTranslator() {
  // State to store the selected file object
  const [file, setFile] = useState(null);
  // State to store the object URL for image preview
  const [previewUrl, setPreviewUrl] = useState(null);
  // State to store the selected language for text-to-speech (Sinhala or English)
  const [language, setLanguage] = useState('Sinhala');
  // State to store status messages displayed to the user
  const [status, setStatus] = useState('');
  // State to control visibility of success notification popup
  const [showPopup, setShowPopup] = useState(false);
  // State to store the message content displayed in the success popup
  const [popupMessage, setPopupMessage] = useState('');

  // Cleanup effect: revoke the object URL when component unmounts or previewUrl changes
  // This prevents memory leaks by freeing up the blob URL reference
  useEffect(() => {
    return () => {
      // Cleanup function: runs when component unmounts
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Handler function for when user selects a file from the file input
  // This function uploads the file to the backend and creates a preview
  async function handleFileChange(e) {
    // Extract the first selected file from the input element
    const f = e.target.files && e.target.files[0];
    // Exit early if no file was selected
    if (!f) return;
    
    // Update the file state with the selected file
    setFile(f);
    
    // Revoke the previous preview URL if it exists to free up memory
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    
    // Create a new object URL for the selected file for preview display
    setPreviewUrl(URL.createObjectURL(f));
    
    // Update status to indicate upload is in progress
    setStatus('Uploading...');
    
    try {
      // Create a FormData object to send the file as multipart/form-data
      const formData = new FormData();
      // Append the file with the field name expected by the backend
      formData.append('uploadfile', f);
      
      // Send the file to the backend upload endpoint
      const res = await fetch(`${API_BASE_URL}/api/brailleapplication/uploadFile`, {
        method: 'POST',
        body: formData,
      });
      
      // Check if the response is successful (status 200-299)
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
      
      // Update status to indicate successful upload
      setStatus('Upload successful.');
    } catch (err) {
      // If an error occurs, display the error message to the user
      setStatus('Upload error: ' + err.message);
    }
  }

  // Handler function to trigger the image scanning process
  // This sends a scan request to the backend to convert the Braille image to text
  async function handleScan() {
    // Update status to show scanning is in progress
    setStatus('Scanning...');
    
    try {
      // Send a POST request to the scan endpoint
      const res = await fetch(`${API_BASE_URL}/api/brailleapplication/scan`, { method: 'POST' });
      
      // Check if the response is successful
      if (!res.ok) throw new Error(`Scan failed: ${res.status}`);
      
      // Update status to confirm the request was sent
      setStatus('Scan request sent.');
      
      // Set the success popup message
      setPopupMessage('✓ Scan completed successfully!');
      
      // Display the success popup to the user
      setShowPopup(true);
      
      // Auto-dismiss the popup after 3 seconds
      setTimeout(() => setShowPopup(false), 3000);
    } catch (err) {
      // If an error occurs, display the error message to the user
      setStatus('Scan error: ' + err.message);
    }
  }

  // Handler function to trigger text-to-speech synthesis
  // Converts the scanned text to audio in the selected language (Sinhala or English)
  async function handleListen() {
    // Update status to show the listen process is starting
    setStatus('Starting listen...');
    
    try {
      // Send a POST request to the listen endpoint with the selected language
      // encodeURIComponent ensures the language parameter is properly URL-encoded
      const res = await fetch(`${API_BASE_URL}/api/brailleapplication/listen/${encodeURIComponent(language)}`, { method: 'POST' });
      
      // Check if the response is successful
      if (!res.ok) throw new Error(`Listen failed: ${res.status}`);
      
      // Update status to confirm the listen request was sent
      setStatus('Listen request sent.');
    } catch (err) {
      // If an error occurs, display the error message to the user
      setStatus('Listen error: ' + err.message);
    }
  }

  // Render the component UI
  return (
    // Main container with Bootstrap padding classes
    <div className="container py-4">
      {/* Header title */}
      <h2 className="mb-4 text-center">Braillee Reader</h2>
      
      {/* Main content row with two columns */}
      <div className="row">
        {/* Left column: Upload and Scan sections */}
        <div className="col-md-6">
          {/* Step 1: File upload section */}
          <div className="mb-3">
            <label className="form-label">Step 01: Upload an Image</label>
            {/* File input accepts only image files */}
            <input className="form-control" type="file" accept="image/*" onChange={handleFileChange} />
          </div>
          
          {/* Step 2: Scan button section */}
          <div className="mb-3">
            {/* Scan button is disabled until a file is selected */}
            <button className="btn btn-success me-2" onClick={handleScan} disabled={!file}>Scan Image</button>
          </div>
        </div>
        
        {/* Right column: Language selection and Listen section */}
        <div className="col-md-6">
          {/* Step 3: Language selection and text-to-speech section */}
          <div className="mb-3">
            <label className="form-label">Step 03: Select the Language and Listen</label>
            
            {/* Language selection radio buttons */}
            <div>
              {/* Sinhala language option */}
              <div className="form-check form-check-inline">
                <input className="form-check-input" type="radio" name="lang" id="langSinhala" checked={language === 'Sinhala'} onChange={() => setLanguage('Sinhala')} />
                <label className="form-check-label" htmlFor="langSinhala">Sinhala</label>
              </div>
              
              {/* English language option */}
              <div className="form-check form-check-inline">
                <input className="form-check-input" type="radio" name="lang" id="langEnglish" checked={language === 'English'} onChange={() => setLanguage('English')} />
                <label className="form-check-label" htmlFor="langEnglish">English</label>
              </div>
            </div>
            
            {/* Listen button to trigger text-to-speech (disabled until a file is selected) */}
            <button className="btn btn-warning mt-2" onClick={handleListen} disabled={!file}>Listen</button>
          </div>
        </div>
      </div>

      {/* Image preview section */}
      <div className="row mt-4">
        <div className="col-12">
          {/* Display selected image preview if available */}
          {previewUrl ? (
            <div className="preview-wrapper">
              <img src={previewUrl} alt="preview" className="img-thumbnail preview-img" />
            </div>
          ) : (
            // Display placeholder message if no image is selected
            <div className="border p-5 text-muted">No image selected</div>
          )}
        </div>
      </div>

      {/* Status message section displays feedback to the user */}
      <div className="row mt-3">
        <div className="col-12">
          {/* Show status messages like "Uploading..." or error messages */}
          <small className="text-muted">{status}</small>
        </div>
      </div>

      {/* Success popup notification - shown conditionally based on showPopup state */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-modal">
            <div className="popup-content">
              <h3 className="popup-title">Success!</h3>
              <p className="popup-message">{popupMessage}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
