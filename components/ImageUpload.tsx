'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { UserDetails, UploadState } from '@/types';
import { validateImageFile, analyzeImage } from '@/lib/api';
import { Upload, Camera, X, Eye, ArrowLeft } from 'lucide-react';
import Image from 'next/image';

interface ImageUploadProps {
  userDetails: UserDetails;
  onBack: () => void;
  onAnalysisComplete: (result: any) => void;
}

export function ImageUpload({ userDetails, onBack, onAnalysisComplete }: ImageUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    progress: 0,
    error: null,
  });
  const [isDragOver, setIsDragOver] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    const validationError = validateImageFile(file);
    if (validationError) {
      setUploadState(prev => ({ ...prev, error: validationError }));
      return;
    }

    setSelectedFile(file);
    setUploadState({ isUploading: false, progress: 0, error: null });

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setUploadState({ isUploading: true, progress: 0, error: null });

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadState(prev => ({
          ...prev,
          progress: Math.min(prev.progress + 10, 90)
        }));
      }, 500);

      const result = await analyzeImage(selectedFile, userDetails);
      
      clearInterval(progressInterval);
      setUploadState(prev => ({ ...prev, progress: 100 }));
      
      setTimeout(() => {
        onAnalysisComplete({ result, imageName: selectedFile.name });
      }, 500);

    } catch (error) {
      setUploadState({
        isUploading: false,
        progress: 0,
        error: error instanceof Error ? error.message : 'Analysis failed',
      });
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    setUploadState({ isUploading: false, progress: 0, error: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  return (
    <Card className="w-full max-w-2xl mx-auto glass-morphism animate-slide-up">
      <CardHeader className="text-center space-y-2">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div className="w-16 h-16 medical-gradient rounded-full flex items-center justify-center">
            <Eye className="w-8 h-8 text-white" />
          </div>
          <div className="w-16" /> {/* Spacer for centering */}
        </div>
        <CardTitle className="text-2xl font-bold text-gray-800">Upload Fundus Image</CardTitle>
        <CardDescription className="text-gray-600">
          Upload a clear fundus photograph for AI-powered eye disease analysis
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!selectedFile ? (
          <div
            className={`upload-zone ${isDragOver ? 'dragover' : ''} rounded-lg p-8 text-center transition-all duration-300`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-700 mb-2">
              Drag & drop your fundus image here
            </p>
            <p className="text-sm text-gray-500 mb-6">
              or click to browse files (JPEG, PNG • Max 10MB)
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2"
                variant="outline"
              >
                <Upload className="w-4 h-4" />
                Choose File
              </Button>
              
              <Button
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center gap-2"
                variant="outline"
              >
                <Camera className="w-4 h-4" />
                Take Photo
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              onChange={handleFileInputChange}
              className="hidden"
            />
            
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative group">
              <div className="relative w-full h-64 rounded-lg overflow-hidden border-2 border-gray-200">
                <Image
                  src={preview!}
                  alt="Selected fundus image"
                  fill
                  className="object-contain"
                />
              </div>
              <Button
                onClick={clearSelection}
                size="sm"
                variant="destructive"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="text-center">
              <p className="font-medium text-gray-700">{selectedFile.name}</p>
              <p className="text-sm text-gray-500">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
        )}

        {uploadState.error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{uploadState.error}</p>
          </div>
        )}

        {uploadState.isUploading && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Analyzing image...</span>
              <span className="text-blue-600">{uploadState.progress}%</span>
            </div>
            <Progress value={uploadState.progress} className="h-2" />
            <p className="text-xs text-gray-500 text-center">
              This may take a few moments. Please don't close the page.
            </p>
          </div>
        )}

        <Button
          onClick={handleAnalyze}
          disabled={!selectedFile || uploadState.isUploading}
          className="w-full medical-gradient hover:opacity-90 transition-opacity text-lg py-6"
        >
          {uploadState.isUploading ? (
            <div className="flex items-center gap-2">
              <div className="animate-pulse-soft">Analyzing...</div>
            </div>
          ) : (
            'Analyze Image'
          )}
        </Button>

        <p className="text-xs text-gray-500 text-center">
          Your image will be processed securely and not stored permanently.
        </p>
      </CardContent>
    </Card>
  );
}