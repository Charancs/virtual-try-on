#!/usr/bin/env python3
"""
Virtual Try-On Backend API
Uses Fashn.ai API v1.6 for virtual try-on functionality

This module provides a complete backend solution for virtual try-on using Fashn.ai API.
It handles image processing, API communication, status polling, and error handling.

Author: Final Year Project
Date: October 2025
"""

import os
import time
import base64
import json
import requests
from typing import Dict, Any, Optional, List, Union
from dataclasses import dataclass
from enum import Enum
import logging
from pathlib import Path


# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class TryOnMode(Enum):
    """Processing modes for virtual try-on"""
    PERFORMANCE = "performance"  # Faster but may compromise quality
    BALANCED = "balanced"       # Perfect balance between speed and quality
    QUALITY = "quality"         # Slower but highest quality


class GarmentCategory(Enum):
    """Garment categories for try-on"""
    AUTO = "auto"           # Automatic detection
    TOPS = "tops"          # Upper body garments
    BOTTOMS = "bottoms"    # Lower body garments
    ONE_PIECES = "one-pieces"  # Full body garments


class ModerationLevel(Enum):
    """Content moderation levels"""
    CONSERVATIVE = "conservative"  # Strictest moderation
    PERMISSIVE = "permissive"     # Allows swimwear, underwear
    NONE = "none"                 # No moderation (use responsibly)


class GarmentPhotoType(Enum):
    """Types of garment photos"""
    AUTO = "auto"        # Automatic detection
    FLAT_LAY = "flat-lay"  # Flat-lay or ghost mannequin
    MODEL = "model"       # Garment on a model


class OutputFormat(Enum):
    """Output image formats"""
    PNG = "png"    # Highest quality
    JPEG = "jpeg"  # Faster, slightly compressed


@dataclass
class TryOnRequest:
    """Data class for try-on request parameters"""
    model_image: str  # URL or base64
    garment_image: str  # URL or base64
    category: GarmentCategory = GarmentCategory.AUTO
    segmentation_free: bool = True
    moderation_level: ModerationLevel = ModerationLevel.PERMISSIVE
    garment_photo_type: GarmentPhotoType = GarmentPhotoType.AUTO
    mode: TryOnMode = TryOnMode.BALANCED
    seed: int = 42
    num_samples: int = 1
    output_format: OutputFormat = OutputFormat.PNG
    return_base64: bool = False


@dataclass
class TryOnResponse:
    """Data class for try-on response"""
    id: str
    status: str
    output: Optional[List[str]] = None
    error: Optional[Dict[str, Any]] = None


class FashnAPIError(Exception):
    """Custom exception for Fashn API errors"""
    def __init__(self, message: str, error_name: str = None, status_code: int = None):
        self.message = message
        self.error_name = error_name
        self.status_code = status_code
        super().__init__(self.message)


class VirtualTryOnAPI:
    """
    Main class for handling virtual try-on operations using Fashn.ai API
    """
    
    def __init__(self, api_key: str, base_url: str = "https://api.fashn.ai/v1"):
        """
        Initialize the Virtual Try-On API client
        
        Args:
            api_key: Your Fashn.ai API key
            base_url: Base URL for Fashn.ai API (default: https://api.fashn.ai/v1)
        """
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}"
        }
        
        # Validate API key
        if not api_key or api_key == "YOUR_API_KEY":
            raise ValueError("Please provide a valid Fashn.ai API key")
    
    def encode_image_to_base64(self, image_path: str) -> str:
        """
        Encode an image file to base64 string with proper prefix
        
        Args:
            image_path: Path to the image file
            
        Returns:
            Base64 encoded string with proper data URI prefix
        """
        try:
            with open(image_path, "rb") as image_file:
                encoded_string = base64.b64encode(image_file.read()).decode()
                
            # Determine image format from file extension
            file_extension = Path(image_path).suffix.lower()
            if file_extension in ['.jpg', '.jpeg']:
                mime_type = 'image/jpeg'
            elif file_extension == '.png':
                mime_type = 'image/png'
            elif file_extension == '.webp':
                mime_type = 'image/webp'
            else:
                mime_type = 'image/jpeg'  # Default fallback
                
            return f"data:{mime_type};base64,{encoded_string}"
            
        except FileNotFoundError:
            raise FashnAPIError(f"Image file not found: {image_path}")
        except Exception as e:
            raise FashnAPIError(f"Error encoding image: {str(e)}")
    
    def validate_image_input(self, image_input: str) -> str:
        """
        Validate and process image input (URL or file path)
        
        Args:
            image_input: Image URL or local file path
            
        Returns:
            Processed image input (URL or base64)
        """
        # Check if it's a URL
        if image_input.startswith('http://') or image_input.startswith('https://'):
            return image_input
        
        # Check if it's already base64
        if image_input.startswith('data:image/'):
            return image_input
        
        # Assume it's a local file path
        if os.path.exists(image_input):
            return self.encode_image_to_base64(image_input)
        
        raise FashnAPIError(f"Invalid image input: {image_input}")
    
    def submit_tryon_request(self, request: TryOnRequest) -> str:
        """
        Submit a virtual try-on request to Fashn.ai API
        
        Args:
            request: TryOnRequest object with all parameters
            
        Returns:
            Prediction ID for status polling
        """
        try:
            # Validate and process images
            model_image = self.validate_image_input(request.model_image)
            garment_image = self.validate_image_input(request.garment_image)
            
            # Prepare request payload
            payload = {
                "model_name": "tryon-v1.6",
                "inputs": {
                    "model_image": model_image,
                    "garment_image": garment_image,
                    "category": request.category.value,
                    "segmentation_free": request.segmentation_free,
                    "moderation_level": request.moderation_level.value,
                    "garment_photo_type": request.garment_photo_type.value,
                    "mode": request.mode.value,
                    "seed": request.seed,
                    "num_samples": request.num_samples,
                    "output_format": request.output_format.value,
                    "return_base64": request.return_base64
                }
            }
            
            logger.info(f"Submitting try-on request with mode: {request.mode.value}")
            
            # Make API request
            response = requests.post(
                f"{self.base_url}/run",
                headers=self.headers,
                json=payload,
                timeout=30
            )
            
            # Handle HTTP errors
            if response.status_code != 200:
                raise FashnAPIError(
                    f"API request failed with status {response.status_code}: {response.text}",
                    status_code=response.status_code
                )
            
            # Parse response
            result = response.json()
            
            if result.get('error'):
                raise FashnAPIError(
                    result['error'].get('message', 'Unknown error'),
                    result['error'].get('name', 'APIError')
                )
            
            prediction_id = result.get('id')
            if not prediction_id:
                raise FashnAPIError("No prediction ID returned from API")
            
            logger.info(f"Try-on request submitted successfully. Prediction ID: {prediction_id}")
            return prediction_id
            
        except requests.exceptions.RequestException as e:
            raise FashnAPIError(f"Network error: {str(e)}")
        except json.JSONDecodeError as e:
            raise FashnAPIError(f"Invalid JSON response: {str(e)}")
        except Exception as e:
            if isinstance(e, FashnAPIError):
                raise
            raise FashnAPIError(f"Unexpected error: {str(e)}")
    
    def check_status(self, prediction_id: str) -> TryOnResponse:
        """
        Check the status of a try-on request
        
        Args:
            prediction_id: The prediction ID returned from submit_tryon_request
            
        Returns:
            TryOnResponse object with current status and results
        """
        try:
            response = requests.get(
                f"{self.base_url}/status/{prediction_id}",
                headers=self.headers,
                timeout=10
            )
            
            if response.status_code != 200:
                raise FashnAPIError(
                    f"Status check failed with status {response.status_code}: {response.text}",
                    status_code=response.status_code
                )
            
            result = response.json()
            
            return TryOnResponse(
                id=result.get('id', prediction_id),
                status=result.get('status', 'unknown'),
                output=result.get('output'),
                error=result.get('error')
            )
            
        except requests.exceptions.RequestException as e:
            raise FashnAPIError(f"Network error during status check: {str(e)}")
        except json.JSONDecodeError as e:
            raise FashnAPIError(f"Invalid JSON in status response: {str(e)}")
    
    def wait_for_completion(
        self, 
        prediction_id: str, 
        max_wait_time: int = 300, 
        poll_interval: int = 2
    ) -> TryOnResponse:
        """
        Poll the API until the try-on is complete or fails
        
        Args:
            prediction_id: The prediction ID to poll
            max_wait_time: Maximum time to wait in seconds (default: 300)
            poll_interval: Time between polls in seconds (default: 2)
            
        Returns:
            TryOnResponse object with final results
        """
        start_time = time.time()
        
        logger.info(f"Waiting for completion of prediction: {prediction_id}")
        
        while time.time() - start_time < max_wait_time:
            try:
                response = self.check_status(prediction_id)
                
                if response.status == "completed":
                    logger.info("Try-on completed successfully!")
                    return response
                elif response.status == "failed":
                    error_msg = "Try-on failed"
                    if response.error:
                        error_msg += f": {response.error.get('message', 'Unknown error')}"
                    raise FashnAPIError(
                        error_msg,
                        response.error.get('name') if response.error else 'ProcessingError'
                    )
                elif response.status in ["processing", "starting"]:
                    logger.info(f"Status: {response.status}... waiting {poll_interval}s")
                    time.sleep(poll_interval)
                else:
                    logger.warning(f"Unknown status: {response.status}")
                    time.sleep(poll_interval)
                    
            except FashnAPIError:
                raise
            except Exception as e:
                logger.error(f"Error during polling: {str(e)}")
                time.sleep(poll_interval)
        
        raise FashnAPIError(f"Try-on timed out after {max_wait_time} seconds")
    
    def process_tryon(
        self, 
        model_image: str, 
        garment_image: str,
        **kwargs
    ) -> TryOnResponse:
        """
        Complete try-on process: submit request and wait for completion
        
        Args:
            model_image: Path or URL to model image
            garment_image: Path or URL to garment image
            **kwargs: Additional parameters for TryOnRequest
            
        Returns:
            TryOnResponse object with final results
        """
        # Create request object
        request = TryOnRequest(
            model_image=model_image,
            garment_image=garment_image,
            **kwargs
        )
        
        # Submit request
        prediction_id = self.submit_tryon_request(request)
        
        # Wait for completion
        return self.wait_for_completion(prediction_id)
    
    def download_result_image(self, image_url: str, save_path: str) -> str:
        """
        Download result image from URL
        
        Args:
            image_url: URL of the generated image
            save_path: Local path to save the image
            
        Returns:
            Path to the saved image
        """
        try:
            response = requests.get(image_url, timeout=30)
            response.raise_for_status()
            
            # Create directory if it doesn't exist
            os.makedirs(os.path.dirname(save_path), exist_ok=True)
            
            with open(save_path, 'wb') as f:
                f.write(response.content)
            
            logger.info(f"Image saved to: {save_path}")
            return save_path
            
        except Exception as e:
            raise FashnAPIError(f"Error downloading image: {str(e)}")


def main():
    """
    Example usage of the Virtual Try-On API
    """
    # Initialize API client
    # IMPORTANT: Replace 'YOUR_API_KEY' with your actual Fashn.ai API key
    try:
        api = VirtualTryOnAPI(api_key=os.getenv('FASHN_API_KEY', 'YOUR_API_KEY'))
        
        # Example try-on request
        model_image_path = "path/to/model/image.jpg"  # Replace with actual path
        garment_image_path = "path/to/garment/image.jpg"  # Replace with actual path
        
        # Process try-on with custom parameters
        result = api.process_tryon(
            model_image=model_image_path,
            garment_image=garment_image_path,
            mode=TryOnMode.QUALITY,
            category=GarmentCategory.AUTO,
            num_samples=2,
            output_format=OutputFormat.PNG
        )
        
        print(f"Try-on completed! Generated {len(result.output)} images:")
        
        # Download generated images
        for i, image_url in enumerate(result.output):
            save_path = f"output/tryon_result_{i+1}.png"
            api.download_result_image(image_url, save_path)
            print(f"Saved: {save_path}")
            
    except FashnAPIError as e:
        print(f"API Error: {e.message}")
        if e.error_name:
            print(f"Error Type: {e.error_name}")
    except Exception as e:
        print(f"Unexpected error: {str(e)}")


if __name__ == "__main__":
    main()