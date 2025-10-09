'use client';

import React, { useState, useRef } from 'react';
import { Upload, Wand2, Download, Settings, RotateCcw, Sparkles } from 'lucide-react';
import Image from 'next/image';

interface ProcessingResult {
  job_id: string;
  result_url?: string;
  status: 'processing' | 'completed' | 'failed';
  message?: string;
}

export default function TryOnInterface() {
  const [modelImage, setModelImage] = useState<File | null>(null);
  const [garmentImage, setGarmentImage] = useState<File | null>(null);
  const [modelPreview, setModelPreview] = useState<string>('');
  const [garmentPreview, setGarmentPreview] = useState<string>('');
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMode, setProcessingMode] = useState('balanced');
  const [garmentType, setGarmentType] = useState('auto');

  const modelInputRef = useRef<HTMLInputElement>(null);
  const garmentInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (file: File, type: 'model' | 'garment') => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = e.target?.result as string;
      if (type === 'model') {
        setModelImage(file);
        setModelPreview(preview);
      } else {
        setGarmentImage(file);
        setGarmentPreview(preview);
      }
    };
    reader.readAsDataURL(file);
  };

  const processVirtualTryOn = async () => {
    if (!modelImage || !garmentImage) {
      alert('Please upload both model and garment images');
      return;
    }

    setIsProcessing(true);
    const formData = new FormData();
    formData.append('model_image', modelImage);
    formData.append('garment_image', garmentImage);
    formData.append('processing_mode', processingMode);
    formData.append('garment_type', garmentType);

    try {
      const response = await fetch('/api/tryon', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setResult(data);

      if (data.status === 'processing') {
        pollForResults(data.job_id);
      }
    } catch (error) {
      console.error('Processing failed:', error);
      alert('Processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const pollForResults = async (jobId: string) => {
    const maxAttempts = 30;
    let attempts = 0;

    const poll = async () => {
      attempts++;
      try {
        const response = await fetch(`/api/tryon/${jobId}`);
        const data = await response.json();

        if (data.status === 'completed') {
          setResult(data);
          return;
        } else if (data.status === 'failed') {
          setResult(data);
          return;
        } else if (attempts < maxAttempts) {
          setTimeout(poll, 2000);
        } else {
          setResult({
            job_id: jobId,
            status: 'failed',
            message: 'Processing timeout'
          });
        }
      } catch (error) {
        console.error('Polling failed:', error);
        setResult({
          job_id: jobId,
          status: 'failed',
          message: 'Polling failed'
        });
      }
    };

    poll();
  };

  const resetInterface = () => {
    setModelImage(null);
    setGarmentImage(null);
    setModelPreview('');
    setGarmentPreview('');
    setResult(null);
    setIsProcessing(false);
    if (modelInputRef.current) modelInputRef.current.value = '';
    if (garmentInputRef.current) garmentInputRef.current.value = '';
  };

  const downloadResult = () => {
    if (result?.result_url) {
      const link = document.createElement('a');
      link.href = result.result_url;
      link.download = 'virtual-tryon-result.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4 flex items-center justify-center gap-2">
          <Sparkles className="text-purple-600" />
          AI Virtual Try-On
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-lg">
          Upload your model and garment images to see how they look together using AI
        </p>
      </div>

      {/* Configuration Panel */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="text-gray-600 dark:text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Configuration</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Processing Mode
            </label>
            <select
              value={processingMode}
              onChange={(e) => setProcessingMode(e.target.value)}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="fast">Fast (Lower Quality)</option>
              <option value="balanced">Balanced (Recommended)</option>
              <option value="high_quality">High Quality (Slower)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Garment Type
            </label>
            <select
              value={garmentType}
              onChange={(e) => setGarmentType(e.target.value)}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="auto">Auto Detect</option>
              <option value="upper_body">Upper Body (Shirts, Tops)</option>
              <option value="lower_body">Lower Body (Pants, Skirts)</option>
              <option value="dresses">Dresses</option>
            </select>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Model Image Upload */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Upload className="text-blue-600" />
            Model Image
          </h3>
          
          <div 
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer"
            onClick={() => modelInputRef.current?.click()}
          >
            {modelPreview ? (
              <div className="relative">
                <Image
                  src={modelPreview}
                  alt="Model preview"
                  width={300}
                  height={400}
                  className="mx-auto rounded-lg object-cover"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setModelImage(null);
                    setModelPreview('');
                    if (modelInputRef.current) modelInputRef.current.value = '';
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  ×
                </button>
              </div>
            ) : (
              <div>
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 dark:text-gray-300">
                  Click to upload model image
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  PNG, JPG up to 10MB
                </p>
              </div>
            )}
          </div>
          
          <input
            ref={modelInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageUpload(file, 'model');
            }}
            className="hidden"
          />
        </div>

        {/* Garment Image Upload */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Upload className="text-green-600" />
            Garment Image
          </h3>
          
          <div 
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-green-500 transition-colors cursor-pointer"
            onClick={() => garmentInputRef.current?.click()}
          >
            {garmentPreview ? (
              <div className="relative">
                <Image
                  src={garmentPreview}
                  alt="Garment preview"
                  width={300}
                  height={400}
                  className="mx-auto rounded-lg object-cover"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setGarmentImage(null);
                    setGarmentPreview('');
                    if (garmentInputRef.current) garmentInputRef.current.value = '';
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  ×
                </button>
              </div>
            ) : (
              <div>
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 dark:text-gray-300">
                  Click to upload garment image
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  PNG, JPG up to 10MB
                </p>
              </div>
            )}
          </div>
          
          <input
            ref={garmentInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageUpload(file, 'garment');
            }}
            className="hidden"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mb-8">
        <button
          onClick={processVirtualTryOn}
          disabled={!modelImage || !garmentImage || isProcessing}
          className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all font-semibold"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Processing...
            </>
          ) : (
            <>
              <Wand2 className="h-5 w-5" />
              Generate Try-On
            </>
          )}
        </button>

        <button
          onClick={resetInterface}
          className="flex items-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          <RotateCcw className="h-5 w-5" />
          Reset
        </button>
      </div>

      {/* Results Section */}
      {result && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            Result
          </h3>
          
          {result.status === 'processing' && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-300">
                Processing your virtual try-on... This may take a few minutes.
              </p>
            </div>
          )}

          {result.status === 'completed' && result.result_url && (
            <div className="text-center">
              <div className="relative inline-block">
                <Image
                  src={result.result_url}
                  alt="Virtual try-on result"
                  width={400}
                  height={600}
                  className="mx-auto rounded-lg shadow-lg"
                />
              </div>
              <div className="mt-6">
                <button
                  onClick={downloadResult}
                  className="flex items-center gap-2 mx-auto px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Download className="h-5 w-5" />
                  Download Result
                </button>
              </div>
            </div>
          )}

          {result.status === 'failed' && (
            <div className="text-center py-8">
              <div className="text-red-600 mb-2">❌ Processing Failed</div>
              <p className="text-gray-600 dark:text-gray-300">
                {result.message || 'Something went wrong. Please try again.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}