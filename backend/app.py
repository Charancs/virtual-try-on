#!/usr/bin/env python3
"""
AI Virtual Try-On ML Service
Advanced machine learning service for virtual garment fitting

This service provides state-of-the-art AI-powered virtual try-on capabilities
using deep learning models for realistic garment visualization.

Author: Final Year Project - AI Virtual Try-On System
Date: October 2025
"""

import os
import json
import uuid
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename
from werkzeug.exceptions import RequestEntityTooLarge
from dotenv import load_dotenv
import logging
from datetime import datetime
from pathlib import Path

# Load environment variables
load_dotenv()

# Import our AI model API
from tryon_api import (
    VirtualTryOnAPI, 
    TryOnRequest, 
    TryOnMode, 
    GarmentCategory, 
    ModerationLevel, 
    GarmentPhotoType, 
    OutputFormat,
    FashnAPIError
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for frontend integration

# Configuration
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['OUTPUT_FOLDER'] = 'outputs'
app.config['ALLOWED_EXTENSIONS'] = {'png', 'jpg', 'jpeg', 'webp'}

# Create necessary directories
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(app.config['OUTPUT_FOLDER'], exist_ok=True)

# Initialize API client (will be set when API key is provided)
tryon_api = None


def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']


def init_api_client(api_key):
    """Initialize the Fashn.ai API client"""
    global tryon_api
    try:
        tryon_api = VirtualTryOnAPI(api_key=api_key)
        return True
    except Exception as e:
        logger.error(f"Failed to initialize API client: {str(e)}")
        return False


@app.errorhandler(413)
def too_large(e):
    """Handle file too large error"""
    return jsonify({
        'success': False,
        'error': 'File too large. Maximum size is 16MB.'
    }), 413


@app.errorhandler(RequestEntityTooLarge)
def handle_file_too_large(e):
    """Handle request entity too large"""
    return jsonify({
        'success': False,
        'error': 'File too large. Maximum size is 16MB.'
    }), 413


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'success': True,
        'message': 'Virtual Try-On API Server is running',
        'timestamp': datetime.now().isoformat(),
        'api_configured': tryon_api is not None
    })


@app.route('/api/configure', methods=['POST'])
def configure_api():
    """Configure the Fashn.ai API key"""
    data = request.get_json()
    
    if not data or 'api_key' not in data:
        return jsonify({
            'success': False,
            'error': 'API key is required'
        }), 400
    
    api_key = data['api_key']
    if not api_key or api_key.strip() == '':
        return jsonify({
            'success': False,
            'error': 'Valid API key is required'
        }), 400
    
    if init_api_client(api_key):
        return jsonify({
            'success': True,
            'message': 'API configured successfully'
        })
    else:
        return jsonify({
            'success': False,
            'error': 'Failed to configure API. Please check your API key.'
        }), 400


@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Upload and save image files"""
    if 'file' not in request.files:
        return jsonify({
            'success': False,
            'error': 'No file provided'
        }), 400
    
    file = request.files['file']
    file_type = request.form.get('type', 'unknown')  # 'model' or 'garment'
    
    if file.filename == '':
        return jsonify({
            'success': False,
            'error': 'No file selected'
        }), 400
    
    if not allowed_file(file.filename):
        return jsonify({
            'success': False,
            'error': 'File type not allowed. Use PNG, JPG, JPEG, or WEBP.'
        }), 400
    
    try:
        # Generate unique filename
        file_extension = Path(file.filename).suffix
        unique_filename = f"{file_type}_{uuid.uuid4().hex}{file_extension}"
        secure_name = secure_filename(unique_filename)
        
        # Save file
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_name)
        file.save(file_path)
        
        logger.info(f"File uploaded: {file_path}")
        
        return jsonify({
            'success': True,
            'message': 'File uploaded successfully',
            'file_path': file_path,
            'filename': secure_name,
            'type': file_type
        })
        
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        return jsonify({
            'success': False,
            'error': f'Upload failed: {str(e)}'
        }), 500


@app.route('/api/tryon', methods=['POST'])
def process_tryon():
    """Process virtual try-on request"""
    if not tryon_api:
        return jsonify({
            'success': False,
            'error': 'API not configured. Please configure your Fashn.ai API key first.'
        }), 400
    
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or 'model_image' not in data or 'garment_image' not in data:
            return jsonify({
                'success': False,
                'error': 'Both model_image and garment_image are required'
            }), 400
        
        model_image = data['model_image']
        garment_image = data['garment_image']
        
        # Parse optional parameters with defaults
        mode = TryOnMode(data.get('mode', 'balanced'))
        category = GarmentCategory(data.get('category', 'auto'))
        moderation_level = ModerationLevel(data.get('moderation_level', 'permissive'))
        garment_photo_type = GarmentPhotoType(data.get('garment_photo_type', 'auto'))
        output_format = OutputFormat(data.get('output_format', 'png'))
        
        segmentation_free = data.get('segmentation_free', True)
        seed = data.get('seed', 42)
        num_samples = min(data.get('num_samples', 1), 4)  # Max 4 samples
        return_base64 = data.get('return_base64', False)
        
        logger.info(f"Processing try-on request with mode: {mode.value}")
        
        # Process try-on
        result = tryon_api.process_tryon(
            model_image=model_image,
            garment_image=garment_image,
            mode=mode,
            category=category,
            moderation_level=moderation_level,
            garment_photo_type=garment_photo_type,
            output_format=output_format,
            segmentation_free=segmentation_free,
            seed=seed,
            num_samples=num_samples,
            return_base64=return_base64
        )
        
        # Download images if URLs are provided (not base64)
        downloaded_images = []
        if result.output and not return_base64:
            for i, image_url in enumerate(result.output):
                try:
                    output_filename = f"tryon_result_{uuid.uuid4().hex}_{i+1}.{output_format.value}"
                    output_path = os.path.join(app.config['OUTPUT_FOLDER'], output_filename)
                    
                    tryon_api.download_result_image(image_url, output_path)
                    downloaded_images.append({
                        'url': image_url,
                        'local_path': output_path,
                        'filename': output_filename
                    })
                except Exception as e:
                    logger.error(f"Failed to download image {i+1}: {str(e)}")
        
        return jsonify({
            'success': True,
            'message': 'Try-on completed successfully',
            'prediction_id': result.id,
            'num_samples': len(result.output) if result.output else 0,
            'output_urls': result.output,
            'downloaded_images': downloaded_images,
            'processing_time': 'Variable (5-17 seconds depending on mode)',
            'parameters_used': {
                'mode': mode.value,
                'category': category.value,
                'moderation_level': moderation_level.value,
                'garment_photo_type': garment_photo_type.value,
                'output_format': output_format.value,
                'segmentation_free': segmentation_free,
                'num_samples': num_samples
            }
        })
        
    except FashnAPIError as e:
        logger.error(f"Fashn API Error: {e.message}")
        return jsonify({
            'success': False,
            'error': e.message,
            'error_type': e.error_name
        }), 400
        
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': f'Invalid parameter value: {str(e)}'
        }), 400
        
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return jsonify({
            'success': False,
            'error': f'Processing failed: {str(e)}'
        }), 500


@app.route('/api/status/<prediction_id>', methods=['GET'])
def check_tryon_status(prediction_id):
    """Check the status of a try-on request"""
    if not tryon_api:
        return jsonify({
            'success': False,
            'error': 'API not configured'
        }), 400
    
    try:
        result = tryon_api.check_status(prediction_id)
        
        return jsonify({
            'success': True,
            'prediction_id': result.id,
            'status': result.status,
            'output': result.output,
            'error': result.error
        })
        
    except FashnAPIError as e:
        return jsonify({
            'success': False,
            'error': e.message,
            'error_type': e.error_name
        }), 400
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/download/<filename>', methods=['GET'])
def download_result(filename):
    """Download generated try-on result"""
    try:
        file_path = os.path.join(app.config['OUTPUT_FOLDER'], secure_filename(filename))
        
        if not os.path.exists(file_path):
            return jsonify({
                'success': False,
                'error': 'File not found'
            }), 404
        
        return send_file(file_path, as_attachment=True)
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/options', methods=['GET'])
def get_options():
    """Get available options for try-on parameters"""
    return jsonify({
        'success': True,
        'options': {
            'modes': [mode.value for mode in TryOnMode],
            'categories': [cat.value for cat in GarmentCategory],
            'moderation_levels': [level.value for level in ModerationLevel],
            'garment_photo_types': [photo_type.value for photo_type in GarmentPhotoType],
            'output_formats': [format.value for format in OutputFormat],
            'max_samples': 4,
            'supported_formats': list(app.config['ALLOWED_EXTENSIONS']),
            'max_file_size': '16MB'
        }
    })


if __name__ == '__main__':
    # Try to initialize with environment variable
    fashn_api_key = os.getenv('FASHN_API_KEY')
    if fashn_api_key and fashn_api_key != 'YOUR_API_KEY':
        init_api_client(fashn_api_key)
        logger.info("API client initialized from environment variable")
    else:
        logger.warning("No API key found in environment. Configure via /api/configure endpoint")
    
    # Run the server
    app.run(debug=True, host='0.0.0.0', port=5000)