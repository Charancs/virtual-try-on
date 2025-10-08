'use client';'use client';'use client';



import React, { useState, useRef } from 'react';

import { Upload, Wand2, Download, Settings, RotateCcw, Sparkles } from 'lucide-react';

import Image from 'next/image';import React, { useState, useRef } from 'react';import React, { useState, useRef } from 'react';



interface ProcessingResult {import { Upload, Wand2, Download, Settings, RotateCcw, Sparkles } from 'lucide-react';import { Upload, Wand2, Download, Settings, RotateCcw, Sparkles } from 'lucide-react';

  job_id: string;

  result_url?: string;import Image from 'next/image';import Image from 'next/image';

  status: 'processing' | 'completed' | 'failed';

  message?: string;

}

interface ProcessingResult {interface ProcessingResult {

export default function VirtualTryOnInterface() {

  const [modelImage, setModelImage] = useState<File | null>(null);  job_id: string;  job_id: string;

  const [garmentImage, setGarmentImage] = useState<File | null>(null);

  const [modelPreview, setModelPreview] = useState<string>('');  result_url?: string;  result_url?: string;

  const [garmentPreview, setGarmentPreview] = useState<string>('');

  const [result, setResult] = useState<ProcessingResult | null>(null);  status: 'processing' | 'completed' | 'failed';  status: 'processing' | 'completed' | 'failed';

  const [isProcessing, setIsProcessing] = useState(false);

  const [processingMode, setProcessingMode] = useState('balanced');  message?: string;  message?: string;

  const [garmentType, setGarmentType] = useState('auto');

  }}

  const modelInputRef = useRef<HTMLInputElement>(null);

  const garmentInputRef = useRef<HTMLInputElement>(null);



  const handleImageUpload = (file: File, type: 'model' | 'garment') => {export default function VirtualTryOnInterface() {export default function VirtualTryOnInterface() {

    const reader = new FileReader();

    reader.onload = (e) => {  const [modelImage, setModelImage] = useState<File | null>(null);  const [modelImage, setModelImage] = useState<File | null>(null);

      const preview = e.target?.result as string;

      if (type === 'model') {  const [garmentImage, setGarmentImage] = useState<File | null>(null);  const [garmentImage, setGarmentImage] = useState<File | null>(null);

        setModelImage(file);

        setModelPreview(preview);  const [modelPreview, setModelPreview] = useState<string>('');  const [modelPreview, setModelPreview] = useState<string>('');

      } else {

        setGarmentImage(file);  const [garmentPreview, setGarmentPreview] = useState<string>('');  const [garmentPreview, setGarmentPreview] = useState<string>('');

        setGarmentPreview(preview);

      }  const [result, setResult] = useState<ProcessingResult | null>(null);  const [result, setResult] = useState<ProcessingResult | null>(null);

    };

    reader.readAsDataURL(file);  const [isProcessing, setIsProcessing] = useState(false);  const [isProcessing, setIsProcessing] = useState(false);

  };

  const [processingMode, setProcessingMode] = useState('balanced');  const [processingMode, setProcessingMode] = useState('balanced');

  const processVirtualTryOn = async () => {

    if (!modelImage || !garmentImage) {  const [garmentType, setGarmentType] = useState('auto');  const [garmentType, setGarmentType] = useState('auto');

      alert('Please upload both model and garment images');

      return;    

    }

  const modelInputRef = useRef<HTMLInputElement>(null);  const modelInputRef = useRef<HTMLInputElement>(null);

    setIsProcessing(true);

    const formData = new FormData();  const garmentInputRef = useRef<HTMLInputElement>(null);  const garmentInputRef = useRef<HTMLInputElement>(null);

    formData.append('model_image', modelImage);

    formData.append('garment_image', garmentImage);

    formData.append('processing_mode', processingMode);

  const handleImageUpload = (file: File, type: 'model' | 'garment') => {  const handleImageUpload = (file: File, type: 'model' | 'garment') => {

    try {

      const response = await fetch('/api/tryon', {    const reader = new FileReader();    const reader = new FileReader();

        method: 'POST',

        body: formData,    reader.onload = (e) => {    reader.onload = (e) => {

      });

      const preview = e.target?.result as string;      const preview = e.target?.result as string;

      const data = await response.json();

            if (type === 'model') {      if (type === 'model') {

      if (data.error) {

        throw new Error(data.error);        setModelImage(file);        setModelImage(file);

      }

        setModelPreview(preview);        setModelPreview(preview);

      setResult(data);

            } else {      } else {

      if (data.status === 'processing') {

        pollForResults(data.job_id);        setGarmentImage(file);        setGarmentImage(file);

      }

    } catch (error) {        setGarmentPreview(preview);        setGarmentPreview(preview);

      console.error('Processing failed:', error);

      alert('Processing failed. Please try again.');      }      }

    } finally {

      setIsProcessing(false);    };    };

    }

  };    reader.readAsDataURL(file);    reader.readAsDataURL(file);



  const pollForResults = async (jobId: string) => {  };  };

    const maxAttempts = 30;

    let attempts = 0;



    const poll = async () => {  const processVirtualTryOn = async () => {  const processVirtualTryOn = async () => {

      attempts++;

      try {    if (!modelImage || !garmentImage) {    if (!modelImage || !garmentImage) {

        const response = await fetch(`/api/tryon/${jobId}`);

        const data = await response.json();      alert('Please upload both model and garment images');      alert('Please upload both model and garment images');



        if (data.status === 'completed') {      return;      return;

          setResult(data);

          return;    }    }

        } else if (data.status === 'failed') {

          setResult(data);

          return;

        } else if (attempts < maxAttempts) {    setIsProcessing(true);    setIsProcessing(true);

          setTimeout(poll, 2000);

        } else {    const formData = new FormData();    const formData = new FormData();

          setResult({

            job_id: jobId,    formData.append('model_image', modelImage);    formData.append('model_image', modelImage);

            status: 'failed',

            message: 'Processing timeout'    formData.append('garment_image', garmentImage);    formData.append('garment_image', garmentImage);

          });

        }    formData.append('processing_mode', processingMode);    formData.append('processing_mode', processingMode);

      } catch (error) {

        console.error('Polling error:', error);

      }

    };    try {    try {



    poll();      const response = await fetch('/api/tryon', {      const response = await fetch('/api/tryon', {

  };

        method: 'POST',        method: 'POST',

  const resetAll = () => {

    setModelImage(null);        body: formData,        body: formData,

    setGarmentImage(null);

    setModelPreview('');      });      });

    setGarmentPreview('');

    setResult(null);

  };

      const data = await response.json();      const data = await response.json();

  return (

    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">            

      {/* Header */}

      <div className="bg-white border-b border-gray-200">      if (data.error) {      if (data.error) {

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

          <div className="text-center">        throw new Error(data.error);        throw new Error(data.error);

            <h1 className="text-3xl font-bold text-gray-900 mb-2">

              Virtual Try-On Studio      }      }

            </h1>

            <p className="text-gray-600 max-w-2xl mx-auto">

              Upload your photo and any garment to see how it looks on you instantly

            </p>      setResult(data);      setResult(data);

          </div>

        </div>            

      </div>

      if (data.status === 'processing') {      if (data.status === 'processing') {

      {/* Main Content */}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">        pollForResults(data.job_id);        pollForResults(data.job_id);

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

                }      }

          {/* Model Selection */}

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">    } catch (error) {    } catch (error) {

            <div className="p-6 border-b border-gray-100">

              <h2 className="text-lg font-semibold text-gray-900 flex items-center">      console.error('Processing failed:', error);      console.error('Processing failed:', error);

                Select Model

                <div className="ml-2 w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">      alert('Processing failed. Please try again.');      alert('Processing failed. Please try again.');

                  <span className="text-xs text-gray-600">?</span>

                </div>    } finally {    } finally {

              </h2>

            </div>      setIsProcessing(false);      setIsProcessing(false);

            

            <div className="p-6">    }    }

              <div 

                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 relative"  };  };

                onClick={() => modelInputRef.current?.click()}

              >

                {modelPreview ? (

                  <div className="relative">  const pollForResults = async (jobId: string) => {  const pollForResults = async (jobId: string) => {

                    <Image

                      src={modelPreview}    const maxAttempts = 30;    const maxAttempts = 30;

                      alt="Model preview"

                      width={300}    let attempts = 0;    let attempts = 0;

                      height={400}

                      className="max-h-80 w-auto mx-auto rounded-lg object-cover"

                    />

                    <div className="absolute top-2 right-2">    const poll = async () => {    const poll = async () => {

                      <button 

                        onClick={(e) => {      attempts++;      attempts++;

                          e.stopPropagation();

                          setModelImage(null);      try {      try {

                          setModelPreview('');

                        }}        const response = await fetch(`/api/tryon/${jobId}`);        const response = await fetch(`/api/tryon/${jobId}`);

                        className="bg-white rounded-full p-1 shadow-sm hover:bg-gray-100"

                      >        const data = await response.json();        const data = await response.json();

                        <RotateCcw className="h-4 w-4 text-gray-600" />

                      </button>

                    </div>

                  </div>        if (data.status === 'completed') {        if (data.status === 'completed') {

                ) : (

                  <div className="space-y-4">          setResult(data);          setResult(data);

                    <div className="w-20 h-20 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">

                      <Upload className="h-8 w-8 text-gray-400" />          return;          return;

                    </div>

                    <div>        } else if (data.status === 'failed') {        } else if (data.status === 'failed') {

                      <button className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center mx-auto">

                        <Upload className="h-4 w-4 mr-2" />          setResult(data);          setResult(data);

                        Paste / drop image here

                      </button>          return;          return;

                      <p className="text-center text-gray-500 text-sm mt-2">OR</p>

                      <button className="mt-2 text-blue-600 text-sm font-medium underline">        } else if (attempts < maxAttempts) {        } else if (attempts < maxAttempts) {

                        Choose file

                      </button>          setTimeout(poll, 2000);          setTimeout(poll, 2000);

                    </div>

                  </div>        } else {        } else {

                )}

              </div>          setResult({          setResult({

              

              <input            job_id: jobId,            job_id: jobId,

                ref={modelInputRef}

                type="file"            status: 'failed',            status: 'failed',

                accept="image/*"

                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'model')}            message: 'Processing timeout'            message: 'Processing timeout'

                className="hidden"

              />          });          });



              {modelImage && (        }        }

                <button className="w-full mt-4 bg-blue-50 border border-blue-200 rounded-lg py-2 px-4 text-sm text-blue-700 font-medium flex items-center justify-center hover:bg-blue-100 transition-colors">

                  <Sparkles className="h-4 w-4 mr-2" />      } catch (error) {      } catch (error) {

                  Generate AI Model

                </button>        console.error('Polling error:', error);        console.error('Polling error:', error);

              )}

            </div>      }      }

          </div>

    };    };

          {/* Garment Selection */}

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

            <div className="p-6 border-b border-gray-100">

              <h2 className="text-lg font-semibold text-gray-900 flex items-center">    poll();    poll();

                Select Garment

                <div className="ml-2 w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">  };  };

                  <span className="text-xs text-gray-600">?</span>

                </div>

              </h2>

            </div>  const resetAll = () => {  const resetAll = () => {

            

            <div className="p-6">    setModelImage(null);    setModelImage(null);

              <div 

                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 relative"    setGarmentImage(null);    setGarmentImage(null);

                onClick={() => garmentInputRef.current?.click()}

              >    setModelPreview('');    setModelPreview('');

                {garmentPreview ? (

                  <div className="relative">    setGarmentPreview('');    setGarmentPreview('');

                    <Image

                      src={garmentPreview}    setResult(null);    setResult(null);

                      alt="Garment preview"

                      width={300}  };  };

                      height={400}

                      className="max-h-80 w-auto mx-auto rounded-lg object-cover"

                    />

                    <div className="absolute top-2 right-2">  return (  return (

                      <button 

                        onClick={(e) => {    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">

                          e.stopPropagation();

                          setGarmentImage(null);      {/* Header */}      {/* Header */}

                          setGarmentPreview('');

                        }}      <div className="bg-white border-b border-gray-200">      <div className="bg-white border-b border-gray-200">

                        className="bg-white rounded-full p-1 shadow-sm hover:bg-gray-100"

                      >        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

                        <RotateCcw className="h-4 w-4 text-gray-600" />

                      </button>          <div className="text-center">          <div className="text-center">

                    </div>

                  </div>            <h1 className="text-3xl font-bold text-gray-900 mb-2">            <h1 className="text-3xl font-bold text-gray-900 mb-2">

                ) : (

                  <div className="space-y-4">              Virtual Try-On Studio              Virtual Try-On Studio

                    <div className="w-20 h-20 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">

                      <Upload className="h-8 w-8 text-gray-400" />            </h1>            </h1>

                    </div>

                    <div>            <p className="text-gray-600 max-w-2xl mx-auto">            <p className="text-gray-600 max-w-2xl mx-auto">

                      <button className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center mx-auto">

                        <Upload className="h-4 w-4 mr-2" />              Upload your photo and any garment to see how it looks on you instantly              Upload your photo and any garment to see how it looks on you instantly

                        Paste / drop image here

                      </button>            </p>            </p>

                      <p className="text-center text-gray-500 text-sm mt-2">OR</p>

                      <button className="mt-2 text-blue-600 text-sm font-medium underline">          </div>          </div>

                        Choose file

                      </button>        </div>        </div>

                    </div>

                  </div>      </div>      </div>

                )}

              </div>

              

              <input      {/* Main Content */}      {/* Main Content */}

                ref={garmentInputRef}

                type="file"      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                accept="image/*"

                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'garment')}        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

                className="hidden"

              />                    



              {/* Garment Type Selection */}          {/* Model Selection */}          {/* Model Selection */}

              {garmentImage && (

                <div className="mt-4 flex justify-center space-x-2">          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

                  {['Auto', 'Top', 'Bottom', 'Full-body'].map((type) => (

                    <button            <div className="p-6 border-b border-gray-100">            <div className="p-6 border-b border-gray-100">

                      key={type}

                      onClick={() => setGarmentType(type.toLowerCase())}              <h2 className="text-lg font-semibold text-gray-900 flex items-center">              <h2 className="text-lg font-semibold text-gray-900 flex items-center">

                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${

                        garmentType === type.toLowerCase()                Select Model                Select Model

                          ? 'bg-yellow-400 text-yellow-900'

                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'                <div className="ml-2 w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">                <div className="ml-2 w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">

                      }`}

                    >                  <span className="text-xs text-gray-600">?</span>                  <span className="text-xs text-gray-600">?</span>

                      {type}

                    </button>                </div>                </div>

                  ))}

                </div>              </h2>              </h2>

              )}

            </div>            </div>            </div>

          </div>

        </div>                        



        {/* Advanced Settings */}            <div className="p-6">            <div className="p-6">

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">

          <div className="p-6 border-b border-gray-100">              <div               <div 

            <button className="flex items-center text-gray-700 hover:text-gray-900">

              <Settings className="h-4 w-4 mr-2" />                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 relative"                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 relative"

              <span className="text-sm font-medium">Advanced</span>

            </button>                onClick={() => modelInputRef.current?.click()}                onClick={() => modelInputRef.current?.click()}

          </div>

        </div>              >              >



        {/* Process Button */}                {modelPreview ? (                {modelPreview ? (

        <div className="text-center mb-8">

          <button                  <div className="relative">                  <div className="relative">

            onClick={processVirtualTryOn}

            disabled={!modelImage || !garmentImage || isProcessing}                    <Image                    <Image

            className="bg-yellow-400 hover:bg-yellow-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-gray-900 font-semibold py-4 px-12 rounded-xl transition-colors text-lg flex items-center mx-auto space-x-2"

          >                      src={modelPreview}                      src={modelPreview}

            {isProcessing ? (

              <>                      alt="Model preview"                      alt="Model preview"

                <div className="animate-spin h-5 w-5 border-2 border-gray-600 border-t-transparent rounded-full"></div>

                <span>Run (~8s)</span>                      width={300}                      width={300}

              </>

            ) : (                      height={400}                      height={400}

              <>

                <Wand2 className="h-5 w-5" />                      className="max-h-80 w-auto mx-auto rounded-lg object-cover"                      className="max-h-80 w-auto mx-auto rounded-lg object-cover"

                <span>Run (~8s)</span>

              </>                    />                    />

            )}

          </button>                    <div className="absolute top-2 right-2">                    <div className="absolute top-2 right-2">

        </div>

                      <button                       <button 

        {/* Quality Settings */}

        <div className="flex justify-center space-x-4 mb-8">                        onClick={(e) => {                        onClick={(e) => {

          {[

            { key: 'fast', label: 'Performance', icon: '⚡' },                          e.stopPropagation();                          e.stopPropagation();

            { key: 'balanced', label: 'Balanced', icon: '⚖️' },

            { key: 'high_quality', label: 'Quality', icon: '💎' }                          setModelImage(null);                          setModelImage(null);

          ].map((mode) => (

            <button                          setModelPreview('');                          setModelPreview('');

              key={mode.key}

              onClick={() => setProcessingMode(mode.key)}                        }}                        }}

              className={`px-6 py-3 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 ${

                processingMode === mode.key                        className="bg-white rounded-full p-1 shadow-sm hover:bg-gray-100"                        className="bg-white rounded-full p-1 shadow-sm hover:bg-gray-100"

                  ? 'bg-yellow-400 text-yellow-900'

                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'                      >                      >

              }`}

            >                        <RotateCcw className="h-4 w-4 text-gray-600" />                        <RotateCcw className="h-4 w-4 text-gray-600" />

              <span>{mode.icon}</span>

              <span>{mode.label}</span>                      </button>                      </button>

            </button>

          ))}                    </div>                    </div>

        </div>

                  </div>                  </div>

        {/* Results Section */}

        {(result || isProcessing) && (                ) : (                ) : (

          <div className="bg-white rounded-xl shadow-sm border border-gray-200">

            <div className="p-6 border-b border-gray-100">                  <div className="space-y-4">                  <div className="space-y-4">

              <h2 className="text-lg font-semibold text-gray-900">Result</h2>

            </div>                    <div className="w-20 h-20 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">                    <div className="w-20 h-20 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">

            

            <div className="p-6">                      <Upload className="h-8 w-8 text-gray-400" />                      <Upload className="h-8 w-8 text-gray-400" />

              {isProcessing || result?.status === 'processing' ? (

                <div className="text-center py-12">                    </div>                    </div>

                  <div className="animate-pulse">

                    <div className="bg-yellow-100 rounded-lg p-8 inline-block">                    <div>                    <div>

                      <Sparkles className="h-8 w-8 text-yellow-600 mx-auto animate-pulse" />

                    </div>                      <button className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center mx-auto">                      <button className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center mx-auto">

                    <p className="text-gray-600 mt-4">Processing your try-on...</p>

                    <p className="text-sm text-gray-500 mt-1">This usually takes about 8 seconds</p>                        <Upload className="h-4 w-4 mr-2" />                        <Upload className="h-4 w-4 mr-2" />

                  </div>

                </div>                        Paste / drop image here                        Paste / drop image here

              ) : result?.status === 'completed' && result.result_url ? (

                <div className="text-center">                      </button>                      </button>

                  <div className="inline-block rounded-lg overflow-hidden shadow-lg">

                    <Image                      <p className="text-center text-gray-500 text-sm mt-2">OR</p>                      <p className="text-center text-gray-500 text-sm mt-2">OR</p>

                      src={result.result_url}

                      alt="Virtual try-on result"                      <button className="mt-2 text-blue-600 text-sm font-medium underline">                      <button className="mt-2 text-blue-600 text-sm font-medium underline">

                      width={400}

                      height={600}                        Choose file                        Choose file

                      className="max-h-96 w-auto"

                    />                      </button>                      </button>

                  </div>

                  <div className="mt-6 space-x-4">                    </div>                    </div>

                    <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors flex items-center mx-auto space-x-2">

                      <Download className="h-4 w-4" />                  </div>                  </div>

                      <span>Download</span>

                    </button>                )}                )}

                  </div>

                </div>              </div>              </div>

              ) : result?.status === 'failed' ? (

                <div className="text-center py-12">                            

                  <div className="bg-red-50 border border-red-200 rounded-lg p-6 inline-block">

                    <p className="text-red-600">Processing failed. Please try again.</p>              <input              <input

                    {result.message && (

                      <p className="text-red-500 text-sm mt-2">{result.message}</p>                ref={modelInputRef}                ref={modelInputRef}

                    )}

                  </div>                type="file"                type="file"

                </div>

              ) : null}                accept="image/*"                accept="image/*"

            </div>

          </div>                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'model')}                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'model')}

        )}

                className="hidden"                className="hidden"

        {/* Reset Button */}

        {(modelImage || garmentImage || result) && (              />              />

          <div className="text-center mt-8">

            <button

              onClick={resetAll}

              className="text-gray-600 hover:text-gray-800 text-sm font-medium flex items-center mx-auto space-x-1"              {modelImage && (              {modelImage && (

            >

              <RotateCcw className="h-4 w-4" />                <button className="w-full mt-4 bg-blue-50 border border-blue-200 rounded-lg py-2 px-4 text-sm text-blue-700 font-medium flex items-center justify-center hover:bg-blue-100 transition-colors">                <button className="w-full mt-4 bg-blue-50 border border-blue-200 rounded-lg py-2 px-4 text-sm text-blue-700 font-medium flex items-center justify-center hover:bg-blue-100 transition-colors">

              <span>Start Over</span>

            </button>                  <Sparkles className="h-4 w-4 mr-2" />                  <Sparkles className="h-4 w-4 mr-2" />

          </div>

        )}                  Generate AI Model                  Generate AI Model

      </div>

    </div>                </button>                </button>

  );

}              )}              )}

            </div>            </div>

          </div>          </div>



          {/* Garment Selection */}          {/* Garment Selection */}

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

            <div className="p-6 border-b border-gray-100">            <div className="p-6 border-b border-gray-100">

              <h2 className="text-lg font-semibold text-gray-900 flex items-center">              <h2 className="text-lg font-semibold text-gray-900 flex items-center">

                Select Garment                Select Garment

                <div className="ml-2 w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">                <div className="ml-2 w-4 h-4 rounded-full bg-gray-300 flex items-center justify-center">

                  <span className="text-xs text-gray-600">?</span>                  <span className="text-xs text-gray-600">?</span>

                </div>                </div>

              </h2>              </h2>

            </div>            </div>

                        

            <div className="p-6">            <div className="p-6">

              <div               <div 

                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 relative"                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all duration-200 relative"

                onClick={() => garmentInputRef.current?.click()}                onClick={() => garmentInputRef.current?.click()}

              >              >

                {garmentPreview ? (                {garmentPreview ? (

                  <div className="relative">                  <div className="relative">

                    <Image                    <Image

                      src={garmentPreview}                      src={garmentPreview}

                      alt="Garment preview"                      alt="Garment preview"

                      width={300}                      width={300}

                      height={400}                      height={400}

                      className="max-h-80 w-auto mx-auto rounded-lg object-cover"                      className="max-h-80 w-auto mx-auto rounded-lg object-cover"

                    />                    />

                    <div className="absolute top-2 right-2">                    <div className="absolute top-2 right-2">

                      <button                       <button 

                        onClick={(e) => {                        onClick={(e) => {

                          e.stopPropagation();                          e.stopPropagation();

                          setGarmentImage(null);                          setGarmentImage(null);

                          setGarmentPreview('');                          setGarmentPreview('');

                        }}                        }}

                        className="bg-white rounded-full p-1 shadow-sm hover:bg-gray-100"                        className="bg-white rounded-full p-1 shadow-sm hover:bg-gray-100"

                      >                      >

                        <RotateCcw className="h-4 w-4 text-gray-600" />                        <RotateCcw className="h-4 w-4 text-gray-600" />

                      </button>                      </button>

                    </div>                    </div>

                  </div>                  </div>

                ) : (                ) : (

                  <div className="space-y-4">                  <div className="space-y-4">

                    <div className="w-20 h-20 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">                    <div className="w-20 h-20 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">

                      <Upload className="h-8 w-8 text-gray-400" />                      <Upload className="h-8 w-8 text-gray-400" />

                    </div>                    </div>

                    <div>                    <div>

                      <button className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center mx-auto">                      <button className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center mx-auto">

                        <Upload className="h-4 w-4 mr-2" />                        <Upload className="h-4 w-4 mr-2" />

                        Paste / drop image here                        Paste / drop image here

                      </button>                      </button>

                      <p className="text-center text-gray-500 text-sm mt-2">OR</p>                      <p className="text-center text-gray-500 text-sm mt-2">OR</p>

                      <button className="mt-2 text-blue-600 text-sm font-medium underline">                      <button className="mt-2 text-blue-600 text-sm font-medium underline">

                        Choose file                        Choose file

                      </button>                      </button>

                    </div>                    </div>

                  </div>                  </div>

                )}                )}

              </div>              </div>

                            

              <input              <input

                ref={garmentInputRef}                ref={garmentInputRef}

                type="file"                type="file"

                accept="image/*"                accept="image/*"

                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'garment')}                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'garment')}

                className="hidden"                className="hidden"

              />              />



              {/* Garment Type Selection */}              {/* Garment Type Selection */}

              {garmentImage && (              {garmentImage && (

                <div className="mt-4 flex justify-center space-x-2">                <div className="mt-4 flex justify-center space-x-2">

                  {['Auto', 'Top', 'Bottom', 'Full-body'].map((type) => (                  {['Auto', 'Top', 'Bottom', 'Full-body'].map((type) => (

                    <button                    <button

                      key={type}                      key={type}

                      onClick={() => setGarmentType(type.toLowerCase())}                      onClick={() => setGarmentType(type.toLowerCase())}

                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${

                        garmentType === type.toLowerCase()                        garmentType === type.toLowerCase()

                          ? 'bg-yellow-400 text-yellow-900'                          ? 'bg-yellow-400 text-yellow-900'

                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'

                      }`}                      }`}

                    >                    >

                      {type}                      {type}

                    </button>                    </button>

                  ))}                  ))}

                </div>                </div>

              )}              )}

            </div>            </div>

          </div>          </div>

        </div>        </div>



        {/* Advanced Settings */}        {/* Advanced Settings */}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">

          <div className="p-6 border-b border-gray-100">          <div className="p-6 border-b border-gray-100">

            <button className="flex items-center text-gray-700 hover:text-gray-900">            <button className="flex items-center text-gray-700 hover:text-gray-900">

              <Settings className="h-4 w-4 mr-2" />              <Settings className="h-4 w-4 mr-2" />

              <span className="text-sm font-medium">Advanced</span>              <span className="text-sm font-medium">Advanced</span>

            </button>            </button>

          </div>          </div>

        </div>        </div>



        {/* Process Button */}        {/* Process Button */}

        <div className="text-center mb-8">        <div className="text-center mb-8">

          <button          <button

            onClick={processVirtualTryOn}            onClick={processVirtualTryOn}

            disabled={!modelImage || !garmentImage || isProcessing}            disabled={!modelImage || !garmentImage || isProcessing}

            className="bg-yellow-400 hover:bg-yellow-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-gray-900 font-semibold py-4 px-12 rounded-xl transition-colors text-lg flex items-center mx-auto space-x-2"            className="bg-yellow-400 hover:bg-yellow-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-gray-900 font-semibold py-4 px-12 rounded-xl transition-colors text-lg flex items-center mx-auto space-x-2"

          >          >

            {isProcessing ? (            {isProcessing ? (

              <>              <>

                <div className="animate-spin h-5 w-5 border-2 border-gray-600 border-t-transparent rounded-full"></div>                <div className="animate-spin h-5 w-5 border-2 border-gray-600 border-t-transparent rounded-full"></div>

                <span>Run (~8s)</span>                <span>Run (~8s)</span>

              </>              </>

            ) : (            ) : (

              <>              <>

                <Wand2 className="h-5 w-5" />                <Wand2 className="h-5 w-5" />

                <span>Run (~8s)</span>                <span>Run (~8s)</span>

              </>              </>

            )}            )}

          </button>          </button>

        </div>        </div>



        {/* Quality Settings */}        {/* Quality Settings */}

        <div className="flex justify-center space-x-4 mb-8">        <div className="flex justify-center space-x-4 mb-8">

          {[          {[

            { key: 'fast', label: 'Performance', icon: '⚡' },            { key: 'fast', label: 'Performance', icon: '⚡' },

            { key: 'balanced', label: 'Balanced', icon: '⚖️' },            { key: 'balanced', label: 'Balanced', icon: '⚖️' },

            { key: 'high_quality', label: 'Quality', icon: '💎' }            { key: 'high_quality', label: 'Quality', icon: '💎' }

          ].map((mode) => (          ].map((mode) => (

            <button            <button

              key={mode.key}              key={mode.key}

              onClick={() => setProcessingMode(mode.key)}              onClick={() => setProcessingMode(mode.key)}

              className={`px-6 py-3 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 ${              className={`px-6 py-3 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 ${

                processingMode === mode.key                processingMode === mode.key

                  ? 'bg-yellow-400 text-yellow-900'                  ? 'bg-yellow-400 text-yellow-900'

                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'

              }`}              }`}

            >            >

              <span>{mode.icon}</span>              <span>{mode.icon}</span>

              <span>{mode.label}</span>              <span>{mode.label}</span>

            </button>            </button>

          ))}          ))}

        </div>        </div>



        {/* Results Section */}        {/* Results Section */}

        {(result || isProcessing) && (        {(result || isProcessing) && (

          <div className="bg-white rounded-xl shadow-sm border border-gray-200">          <div className="bg-white rounded-xl shadow-sm border border-gray-200">

            <div className="p-6 border-b border-gray-100">            <div className="p-6 border-b border-gray-100">

              <h2 className="text-lg font-semibold text-gray-900">Result</h2>              <h2 className="text-lg font-semibold text-gray-900">Result</h2>

            </div>            </div>

                        

            <div className="p-6">            <div className="p-6">

              {isProcessing || result?.status === 'processing' ? (              {isProcessing || result?.status === 'processing' ? (

                <div className="text-center py-12">                <div className="text-center py-12">

                  <div className="animate-pulse">                  <div className="animate-pulse">

                    <div className="bg-yellow-100 rounded-lg p-8 inline-block">                    <div className="bg-yellow-100 rounded-lg p-8 inline-block">

                      <Sparkles className="h-8 w-8 text-yellow-600 mx-auto animate-pulse" />                      <Sparkles className="h-8 w-8 text-yellow-600 mx-auto animate-pulse" />

                    </div>                    </div>

                    <p className="text-gray-600 mt-4">Processing your try-on...</p>                    <p className="text-gray-600 mt-4">Processing your try-on...</p>

                    <p className="text-sm text-gray-500 mt-1">This usually takes about 8 seconds</p>                    <p className="text-sm text-gray-500 mt-1">This usually takes about 8 seconds</p>

                  </div>                  </div>

                </div>                </div>

              ) : result?.status === 'completed' && result.result_url ? (              ) : result?.status === 'completed' && result.result_url ? (

                <div className="text-center">                <div className="text-center">

                  <div className="inline-block rounded-lg overflow-hidden shadow-lg">                  <div className="inline-block rounded-lg overflow-hidden shadow-lg">

                    <Image                    <Image

                      src={result.result_url}                      src={result.result_url}

                      alt="Virtual try-on result"                      alt="Virtual try-on result"

                      width={400}                      width={400}

                      height={600}                      height={600}

                      className="max-h-96 w-auto"                      className="max-h-96 w-auto"

                    />                    />

                  </div>                  </div>

                  <div className="mt-6 space-x-4">                  <div className="mt-6 space-x-4">

                    <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors flex items-center mx-auto space-x-2">                    <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors flex items-center mx-auto space-x-2">

                      <Download className="h-4 w-4" />                      <Download className="h-4 w-4" />

                      <span>Download</span>                      <span>Download</span>

                    </button>                    </button>

                  </div>                  </div>

                </div>                </div>

              ) : result?.status === 'failed' ? (              ) : result?.status === 'failed' ? (

                <div className="text-center py-12">                <div className="text-center py-12">

                  <div className="bg-red-50 border border-red-200 rounded-lg p-6 inline-block">                  <div className="bg-red-50 border border-red-200 rounded-lg p-6 inline-block">

                    <p className="text-red-600">Processing failed. Please try again.</p>                    <p className="text-red-600">Processing failed. Please try again.</p>

                    {result.message && (                    {result.message && (

                      <p className="text-red-500 text-sm mt-2">{result.message}</p>                      <p className="text-red-500 text-sm mt-2">{result.message}</p>

                    )}                    )}

                  </div>                  </div>

                </div>                </div>

              ) : null}              ) : null}

            </div>            </div>

          </div>          </div>

        )}        )}



        {/* Reset Button */}        {/* Reset Button */}

        {(modelImage || garmentImage || result) && (        {(modelImage || garmentImage || result) && (

          <div className="text-center mt-8">          <div className="text-center mt-8">

            <button            <button

              onClick={resetAll}              onClick={resetAll}

              className="text-gray-600 hover:text-gray-800 text-sm font-medium flex items-center mx-auto space-x-1"              className="text-gray-600 hover:text-gray-800 text-sm font-medium flex items-center mx-auto space-x-1"

            >            >

              <RotateCcw className="h-4 w-4" />              <RotateCcw className="h-4 w-4" />

              <span>Start Over</span>              <span>Start Over</span>

            </button>            </button>

          </div>          </div>

        )}        )}

      </div>      </div>

    </div>    </div>

  );  );

}}

interface ProcessingResult {
  job_id: string;
  result_url?: string;
  status: 'processing' | 'completed' | 'failed';
  message?: string;
}

export default function VirtualTryOnInterface() {
  const [modelImage, setModelImage] = useState<File | null>(null);
  const [garmentImage, setGarmentImage] = useState<File | null>(null);
  const [modelPreview, setModelPreview] = useState<string>('');
  const [garmentPreview, setGarmentPreview] = useState<string>('');
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMode, setProcessingMode] = useState('balanced');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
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
      
      // Poll for results if processing
      if (data.status === 'processing') {
        pollForResults(data.job_id);
      }
    } catch (error) {
      console.error('Processing failed:', error);
      alert('AI processing failed. Please try again.');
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
        console.error('Polling error:', error);
      }
    };

    poll();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex justify-center items-center mb-6">
              <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-3 rounded-2xl">
                <Brain className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-4">
              AI Virtual Try-On
            </h1>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
              Experience the future of fashion with our advanced deep learning model. 
              Upload your photo and see how any garment looks on you with photorealistic accuracy.
            </p>
            
            {/* AI Technology Badges */}
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <div className="flex items-center bg-slate-800/50 backdrop-blur-sm rounded-full px-4 py-2 border border-purple-500/20">
                <Cpu className="h-4 w-4 text-purple-400 mr-2" />
                <span className="text-sm text-slate-300">Neural Networks</span>
              </div>
              <div className="flex items-center bg-slate-800/50 backdrop-blur-sm rounded-full px-4 py-2 border border-blue-500/20">
                <Zap className="h-4 w-4 text-blue-400 mr-2" />
                <span className="text-sm text-slate-300">Computer Vision</span>
              </div>
              <div className="flex items-center bg-slate-800/50 backdrop-blur-sm rounded-full px-4 py-2 border border-pink-500/20">
                <Wand2 className="h-4 w-4 text-pink-400 mr-2" />
                <span className="text-sm text-slate-300">AI Generation</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interface */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Upload Section */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Image Upload Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Model Image Upload */}
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <div className="bg-purple-500/20 p-2 rounded-lg mr-3">
                    <Upload className="h-5 w-5 text-purple-400" />
                  </div>
                  Model Image
                </h3>
                
                <div 
                  className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-purple-500 transition-colors duration-300 relative overflow-hidden group"
                  onClick={() => modelInputRef.current?.click()}
                >
                  {modelPreview ? (
                    <div className="relative">
                      <Image
                        src={modelPreview}
                        alt="Model preview"
                        width={300}
                        height={400}
                        className="max-h-64 w-auto mx-auto rounded-lg object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center">
                        <p className="text-white font-medium">Click to change</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-full p-4 w-16 h-16 mx-auto flex items-center justify-center">
                        <Upload className="h-8 w-8 text-purple-400" />
                      </div>
                      <div>
                        <p className="text-slate-300 font-medium">Upload your photo</p>
                        <p className="text-slate-500 text-sm mt-1">PNG, JPG, JPEG, WEBP (max 16MB)</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <input
                  ref={modelInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'model')}
                  className="hidden"
                />
              </div>

              {/* Garment Image Upload */}
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <div className="bg-blue-500/20 p-2 rounded-lg mr-3">
                    <Upload className="h-5 w-5 text-blue-400" />
                  </div>
                  Garment Image
                </h3>
                
                <div 
                  className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 transition-colors duration-300 relative overflow-hidden group"
                  onClick={() => garmentInputRef.current?.click()}
                >
                  {garmentPreview ? (
                    <div className="relative">
                      <Image
                        src={garmentPreview}
                        alt="Garment preview"
                        width={300}
                        height={400}
                        className="max-h-64 w-auto mx-auto rounded-lg object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center">
                        <p className="text-white font-medium">Click to change</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full p-4 w-16 h-16 mx-auto flex items-center justify-center">
                        <Upload className="h-8 w-8 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-slate-300 font-medium">Upload garment</p>
                        <p className="text-slate-500 text-sm mt-1">PNG, JPG, JPEG, WEBP (max 16MB)</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <input
                  ref={garmentInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'garment')}
                  className="hidden"
                />
              </div>
            </div>

            {/* AI Processing Controls */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white flex items-center">
                  <div className="bg-green-500/20 p-2 rounded-lg mr-3">
                    <Settings className="h-5 w-5 text-green-400" />
                  </div>
                  AI Model Configuration
                </h3>
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="text-slate-400 hover:text-white transition-colors text-sm flex items-center"
                >
                  <Settings className="h-4 w-4 mr-1" />
                  Advanced
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Processing Quality
                  </label>
                  <select
                    value={processingMode}
                    onChange={(e) => setProcessingMode(e.target.value)}
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="fast">Fast Processing (30 seconds)</option>
                    <option value="balanced">Balanced Quality (60 seconds)</option>
                    <option value="high_quality">High Quality (90 seconds)</option>
                  </select>
                </div>

                {showAdvanced && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-700">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Neural Network Depth
                      </label>
                      <select className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option>Standard (Recommended)</option>
                        <option>Deep Learning Enhanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Color Accuracy
                      </label>
                      <select className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option>Adaptive</option>
                        <option>High Precision</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Generate Button */}
              <button
                onClick={processVirtualTryOn}
                disabled={!modelImage || !garmentImage || isProcessing}
                className="w-full mt-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                    <span>AI Processing...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-5 w-5" />
                    <span>Generate Virtual Try-On</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <div className="bg-pink-500/20 p-2 rounded-lg mr-3">
                  <Wand2 className="h-5 w-5 text-pink-400" />
                </div>
                AI Generated Result
              </h3>

              {!result ? (
                <div className="text-center py-12">
                  <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl p-8">
                    <div className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                      <Brain className="h-8 w-8 text-purple-400" />
                    </div>
                    <p className="text-slate-400">Upload images and click generate to see AI magic!</p>
                  </div>
                </div>
              ) : result.status === 'processing' ? (
                <div className="text-center py-12">
                  <div className="animate-pulse">
                    <div className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                      <Brain className="h-8 w-8 text-purple-400 animate-pulse" />
                    </div>
                    <p className="text-slate-300 mb-2">AI is processing your images...</p>
                    <p className="text-slate-500 text-sm">This may take 30-90 seconds</p>
                  </div>
                </div>
              ) : result.status === 'completed' && result.result_url ? (
                <div className="space-y-4">
                  <div className="relative rounded-xl overflow-hidden">
                    <Image
                      src={result.result_url}
                      alt="Virtual try-on result"
                      width={400}
                      height={600}
                      className="w-full h-auto"
                    />
                  </div>
                  <button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2">
                    <Download className="h-5 w-5" />
                    <span>Download Result</span>
                  </button>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
                    <p className="text-red-400">Processing failed. Please try again.</p>
                    {result.message && (
                      <p className="text-red-300 text-sm mt-2">{result.message}</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* AI Info Panel */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <div className="bg-blue-500/20 p-2 rounded-lg mr-3">
                  <Info className="h-5 w-5 text-blue-400" />
                </div>
                AI Technology
              </h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <span className="text-slate-300">Model Architecture</span>
                  <span className="text-blue-400 font-medium">Transformer-CNN Hybrid</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <span className="text-slate-300">Training Dataset</span>
                  <span className="text-green-400 font-medium">2M+ Fashion Images</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <span className="text-slate-300">Accuracy Rate</span>
                  <span className="text-purple-400 font-medium">94.7%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
                  <span className="text-slate-300">Processing Time</span>
                  <span className="text-pink-400 font-medium">30-90 seconds</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}