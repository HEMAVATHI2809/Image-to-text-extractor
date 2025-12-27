
from flask import Flask, request, jsonify
from flask_cors import CORS
import pytesseract
from PIL import Image
import os
import tempfile
from werkzeug.utils import secure_filename

# Initialize Flask app
app = Flask(__name__)

# Enable CORS for frontend communication
CORS(app)

# Configuration
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'tiff'}
MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB max file size

app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE


# EXAMPLE - Replace with YOUR actual path:
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\tesseract.exe'
# ==============================================================


def allowed_file(filename):
    """
    Check if the uploaded file has an allowed extension
    """
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/')
def home():
    """
    Home route - API information
    """
    return jsonify({
        'message': 'Image to Text Extractor API',
        'version': '1.0',
        'endpoints': {
            '/extract': 'POST - Upload image for text extraction'
        }
    })


@app.route('/extract', methods=['POST'])
def extract_text():
    """
    Main endpoint for extracting text from uploaded images
    Accepts: multipart/form-data with 'image' field
    Returns: JSON with extracted text
    """
    try:
        # Check if image file is in request
        if 'image' not in request.files:
            return jsonify({
                'success': False,
                'error': 'No image file provided'
            }), 400
        
        file = request.files['image']
        
        # Check if file is selected
        if file.filename == '':
            return jsonify({
                'success': False,
                'error': 'No file selected'
            }), 400
        
        # Validate file type
        if not allowed_file(file.filename):
            return jsonify({
                'success': False,
                'error': f'Invalid file type. Allowed types: {", ".join(ALLOWED_EXTENSIONS)}'
            }), 400
        
        try:
            # Process image directly from memory without saving to disk
            image = Image.open(file.stream)
            
            # Extract text using Tesseract OCR
            extracted_text = pytesseract.image_to_string(image)
            
            # Check if any text was extracted
            if not extracted_text.strip():
                return jsonify({
                    'success': True,
                    'text': '',
                    'message': 'No text found in the image'
                })
            
            # Return success response with extracted text
            return jsonify({
                'success': True,
                'text': extracted_text,
                'message': 'Text extracted successfully'
            })
        
        except Exception as e:
            return jsonify({
                'success': False,
                'error': f'Error processing image: {str(e)}'
            }), 500
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Server error: {str(e)}'
        }), 500


@app.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint to verify API is running
    """
    return jsonify({
        'status': 'healthy',
        'message': 'API is running'
    })


# Error handlers
@app.errorhandler(413)
def too_large(e):
    """
    Handle file too large error
    """
    return jsonify({
        'success': False,
        'error': 'File size exceeds 16MB limit'
    }), 413


@app.errorhandler(404)
def not_found(e):
    """
    Handle 404 errors
    """
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404


@app.errorhandler(500)
def internal_error(e):
    """
    Handle internal server errors
    """
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500


if __name__ == '__main__':
    print("🚀 Starting Image to Text Extractor Backend...")
    print("📍 Backend running on: http://localhost:5000")
    print("🔗 API Endpoint: http://localhost:5000/extract")
    print("✅ Ready to accept requests!")
    
    # Run the Flask app
    app.run(debug=True, host='0.0.0.0', port=5000)