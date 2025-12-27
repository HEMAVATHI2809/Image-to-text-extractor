/**
 * Main React Component for Image to Text Extractor
 * Handles image upload, preview, and text extraction
 */

import React, { useState, useRef } from 'react';
import axios from 'axios';
import './App.css';

// Backend API URL
const API_URL = 'http://127.0.0.1:5000/extract';

function App() {
  // State management
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Ref for file input
  const fileInputRef = useRef(null);

  /**
   * Handle image selection from file input
   */
  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    
    if (file) {
      // Validate file type
      const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp'];
      if (!validTypes.includes(file.type)) {
        setError('Please select a valid image file (PNG, JPG, JPEG, GIF, BMP)');
        return;
      }

      // Validate file size (16MB max)
      if (file.size > 16 * 1024 * 1024) {
        setError('File size must be less than 16MB');
        return;
      }

      // Clear previous states
      setError('');
      setSuccess('');
      setExtractedText('');
      
      // Set selected image
      setSelectedImage(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  /**
   * Handle form submission and text extraction
   */
  const handleExtractText = async () => {
    if (!selectedImage) {
      setError('Please select an image first');
      return;
    }

    // Reset states
    setLoading(true);
    setError('');
    setSuccess('');
    setExtractedText('');

    // Create FormData for file upload
    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      // Send POST request to backend
      const response = await axios.post(API_URL, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Handle successful response
      if (response.data.success) {
        setExtractedText(response.data.text);
        if (response.data.text.trim()) {
          setSuccess('Text extracted successfully!');
        } else {
          setSuccess('No text found in the image');
        }
      } else {
        setError(response.data.error || 'Failed to extract text');
      }
    } catch (err) {
      // Handle errors
      if (err.response) {
        setError(err.response.data.error || 'Server error occurred');
      } else if (err.request) {
        setError('Cannot connect to server. Make sure backend is running on http://localhost:5000');
      } else {
        setError('An unexpected error occurred');
      }
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Copy extracted text to clipboard
   */
  const handleCopyText = () => {
    if (extractedText) {
      navigator.clipboard.writeText(extractedText);
      setSuccess('Text copied to clipboard!');
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  /**
   * Reset all states and clear form
   */
  const handleReset = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setExtractedText('');
    setError('');
    setSuccess('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  /**
   * Trigger file input click
   */
  const handleBrowseClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="app">
      {/* Background decoration */}
      <div className="background-decoration">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
        <div className="circle circle-3"></div>
      </div>

      {/* Main container */}
      <div className="container">
        
        {/* Header */}
        <header className="header">
          <div className="logo-container">
            <div className="logo">
              <span className="logo-icon">📄</span>
            </div>
          </div>
          <h1 className="title">Image to Text Extractor</h1>
          <p className="subtitle">
            Extract text from images using AI-powered OCR technology
          </p>
        </header>

        {/* Upload Section */}
        <div className="upload-section">
          <div className="upload-card">
            
            {/* Hidden file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageSelect}
              accept="image/*"
              style={{ display: 'none' }}
            />

            {/* Image preview or upload prompt */}
            {!imagePreview ? (
              <div className="upload-prompt" onClick={handleBrowseClick}>
                <div className="upload-icon">📸</div>
                <h3>Click or Drop Image Here</h3>
                <p>Supports PNG, JPG, JPEG, GIF, BMP (Max 16MB)</p>
              </div>
            ) : (
              <div className="image-preview-container">
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  className="image-preview"
                />
                <button 
                  className="change-image-btn"
                  onClick={handleBrowseClick}
                >
                  Change Image
                </button>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="button-group">
            <button
              className="btn btn-primary"
              onClick={handleExtractText}
              disabled={!selectedImage || loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Extracting...
                </>
              ) : (
                <>
                  <span className="btn-icon">✨</span>
                  Extract Text
                </>
              )}
            </button>

            {selectedImage && (
              <button
                className="btn btn-secondary"
                onClick={handleReset}
                disabled={loading}
              >
                <span className="btn-icon">🔄</span>
                Reset
              </button>
            )}
          </div>

          {/* Status messages */}
          {error && (
            <div className="message message-error">
              <span className="message-icon">⚠️</span>
              {error}
            </div>
          )}

          {success && (
            <div className="message message-success">
              <span className="message-icon">✅</span>
              {success}
            </div>
          )}
        </div>

        {/* Results Section */}
        {extractedText && (
          <div className="results-section">
            <div className="results-header">
              <h2>Extracted Text</h2>
              <button 
                className="copy-btn"
                onClick={handleCopyText}
              >
                <span className="copy-icon">📋</span>
                Copy
              </button>
            </div>
            
            <div className="text-container">
              <pre className="extracted-text">{extractedText}</pre>
            </div>

            <div className="text-info">
              <span>Characters: {extractedText.length}</span>
              <span>Words: {extractedText.trim().split(/\s+/).length}</span>
              <span>Lines: {extractedText.split('\n').length}</span>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="footer">
          <p>
           
          </p>
          <p className="footer-note">
            Your images are processed locally and not stored
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;