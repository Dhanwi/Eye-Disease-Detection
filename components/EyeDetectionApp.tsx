'use client';

import { useState } from 'react';
import { UserDetailsForm } from '@/components/UserDetailsForm';
import { ImageUpload } from '@/components/ImageUpload';
import { AnalysisResults } from '@/components/AnalysisResults';
import { HistoryView } from '@/components/HistoryView';
import { UserDetails, AnalysisResult } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { History, Eye, Sparkles, Shield } from 'lucide-react';

type AppStep = 'welcome' | 'details' | 'upload' | 'results' | 'history';

interface AppState {
  step: AppStep;
  userDetails: UserDetails | null;
  analysisResult: AnalysisResult | null;
  imageName: string | null;
}

export function EyeDetectionApp() {
  const [state, setState] = useState<AppState>({
    step: 'welcome',
    userDetails: null,
    analysisResult: null,
    imageName: null,
  });

  const handleUserDetailsSubmit = (details: UserDetails) => {
    setState(prev => ({
      ...prev,
      step: 'upload',
      userDetails: details,
    }));
  };

  const handleBackToDetails = () => {
    setState(prev => ({
      ...prev,
      step: 'details',
    }));
  };

  const handleAnalysisComplete = ({ result, imageName }: { result: AnalysisResult; imageName: string }) => {
    setState(prev => ({
      ...prev,
      step: 'results',
      analysisResult: result,
      imageName,
    }));
  };

  const handleStartOver = () => {
    setState({
      step: 'details',
      userDetails: null,
      analysisResult: null,
      imageName: null,
    });
  };

  const handleShowHistory = () => {
    setState(prev => ({
      ...prev,
      step: 'history',
    }));
  };

  const handleBackFromHistory = () => {
    setState(prev => ({
      ...prev,
      step: 'welcome',
    }));
  };

  const handleGetStarted = () => {
    setState(prev => ({
      ...prev,
      step: 'details',
    }));
  };

  // Welcome Screen
  if (state.step === 'welcome') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-lg mx-auto glass-morphism animate-slide-up">
          <CardContent className="p-8 text-center space-y-8">
            <div className="space-y-4">
              <div className="w-24 h-24 mx-auto medical-gradient rounded-full flex items-center justify-center">
                <Eye className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-800 mb-3">
                  EyeDetect AI
                </h1>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Advanced AI-powered eye disease detection using fundus image analysis
                </p>
              </div>
            </div>

            <div className="space-y-4 text-left">
              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                <Sparkles className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">Fast & Accurate</h3>
                  <p className="text-sm text-gray-600">
                    Get instant AI analysis with confidence scores and detailed insights
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                <Shield className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">Secure & Private</h3>
                  <p className="text-sm text-gray-600">
                    Your images are processed securely and not stored permanently
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleGetStarted}
                className="w-full medical-gradient hover:opacity-90 transition-opacity text-lg py-6"
              >
                Get Started
              </Button>
              
              <Button
                onClick={handleShowHistory}
                variant="outline"
                className="w-full flex items-center gap-2"
              >
                <History className="w-4 h-4" />
                View History
              </Button>
            </div>

            <p className="text-xs text-gray-500">
              This tool is for informational purposes only. Please consult a healthcare professional for medical advice.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // User Details Form
  if (state.step === 'details') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <UserDetailsForm onSubmit={handleUserDetailsSubmit} />
      </div>
    );
  }

  // Image Upload
  if (state.step === 'upload' && state.userDetails) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <ImageUpload
          userDetails={state.userDetails}
          onBack={handleBackToDetails}
          onAnalysisComplete={handleAnalysisComplete}
        />
      </div>
    );
  }

  // Analysis Results
  if (state.step === 'results' && state.analysisResult && state.imageName && state.userDetails) {
    return (
      <div className="min-h-screen py-8 px-4">
        <AnalysisResults
          result={state.analysisResult}
          imageName={state.imageName}
          userDetails={state.userDetails}
          onStartOver={handleStartOver}
        />
      </div>
    );
  }

  // History View
  if (state.step === 'history') {
    return (
      <div className="min-h-screen py-8 px-4">
        <HistoryView onBack={handleBackFromHistory} />
      </div>
    );
  }

  // Fallback
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center">
        <div className="animate-pulse-soft">
          <Eye className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        </div>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );
}