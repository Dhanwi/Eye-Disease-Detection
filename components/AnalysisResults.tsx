'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AnalysisResult, UserDetails } from '@/types';
import { saveToHistory } from '@/lib/storage';
import { 
  CheckCircle, 
  AlertTriangle, 
  FileText, 
  Download, 
  RotateCcw, 
  Clock,
  TrendingUp,
  Shield,
  Lightbulb
} from 'lucide-react';
import Image from 'next/image';

interface AnalysisResultsProps {
  result: AnalysisResult;
  imageName: string;
  userDetails: UserDetails;
  onStartOver: () => void;
}

export function AnalysisResults({ result, imageName, userDetails, onStartOver }: AnalysisResultsProps) {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Save to history when component mounts
  useState(() => {
    saveToHistory(userDetails, result, imageName);
  });

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getStatusIcon = (confidence: number) => {
    if (confidence >= 80) return <CheckCircle className="w-5 h-5 text-green-600" />;
    return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    
    // Simulate PDF generation - you can integrate with a PDF library here
    setTimeout(() => {
      const element = document.createElement('a');
      const content = `
Eye Disease Analysis Report
=========================

Patient: ${userDetails.name}
Email: ${userDetails.email}
Role: ${userDetails.role || 'Not specified'}
Date: ${new Date(result.timestamp).toLocaleString()}
Image: ${imageName}

Analysis Results:
- Diagnosis: ${result.prediction}
- Confidence: ${result.confidence}%
- Details: ${result.details || 'No additional details'}

${result.recommendations ? `Recommendations:\n${result.recommendations.map(r => `- ${r}`).join('\n')}` : ''}

This report is for informational purposes only and should not replace professional medical advice.
      `;
      
      const blob = new Blob([content], { type: 'text/plain' });
      element.href = URL.createObjectURL(blob);
      element.download = `eye-analysis-${userDetails.name.replace(/\s+/g, '-')}-${Date.now()}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      
      setIsGeneratingPDF(false);
    }, 1500);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-slide-up">
      {/* Main Result Card */}
      <Card className="glass-morphism">
        <CardHeader className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto medical-gradient rounded-full flex items-center justify-center">
            {getStatusIcon(result.confidence)}
          </div>
          <div>
            <CardTitle className="text-3xl font-bold text-gray-800 mb-2">
              Analysis Complete
            </CardTitle>
            <CardDescription className="text-gray-600">
              AI-powered analysis of your fundus image
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Primary Result */}
          <div className="text-center space-y-4">
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-gray-700">Diagnosis</h3>
              <div className="text-4xl font-bold text-gray-900">
                {result.prediction}
              </div>
            </div>
            
            <Badge 
              className={`text-lg px-4 py-2 border ${getConfidenceColor(result.confidence)}`}
              variant="outline"
            >
              <TrendingUp className="w-5 h-5 mr-2" />
              {result.confidence}% Confidence
            </Badge>
          </div>

          <Separator />

          {/* Details Section */}
          {result.details && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-gray-800">Analysis Details</h4>
              </div>
              <p className="text-gray-700 leading-relaxed bg-blue-50 p-4 rounded-lg">
                {result.details}
              </p>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations && result.recommendations.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-600" />
                <h4 className="font-semibold text-gray-800">Recommendations</h4>
              </div>
              <ul className="space-y-2">
                {result.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Heatmap Visualization */}
          {result.heatmap && (
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-800">Visual Analysis</h4>
              <div className="relative w-full h-64 rounded-lg overflow-hidden border">
                <Image
                  src={result.heatmap}
                  alt="Analysis heatmap"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          )}

          <Separator />

          {/* Patient Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-600">
                <Shield className="w-4 h-4" />
                <span className="font-medium">Patient Information</span>
              </div>
              <div className="space-y-1 text-gray-700">
                <p><span className="font-medium">Name:</span> {userDetails.name}</p>
                <p><span className="font-medium">Email:</span> {userDetails.email}</p>
                {userDetails.role && (
                  <p><span className="font-medium">Role:</span> {userDetails.role}</p>
                )}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-4 h-4" />
                <span className="font-medium">Analysis Details</span>
              </div>
              <div className="space-y-1 text-gray-700">
                <p><span className="font-medium">Date:</span> {new Date(result.timestamp).toLocaleDateString()}</p>
                <p><span className="font-medium">Time:</span> {new Date(result.timestamp).toLocaleTimeString()}</p>
                <p><span className="font-medium">Image:</span> {imageName}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button
          onClick={handleDownloadPDF}
          disabled={isGeneratingPDF}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
        >
          <Download className="w-4 h-4" />
          {isGeneratingPDF ? 'Generating...' : 'Download Report'}
        </Button>
        
        <Button
          onClick={onStartOver}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Analyze Another Image
        </Button>
      </div>

      {/* Disclaimer */}
      <Card className="border-yellow-200 bg-yellow-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-yellow-800">
              <p className="font-medium mb-1">Medical Disclaimer</p>
              <p>
                This AI analysis is for informational purposes only and should not replace professional medical advice. 
                Please consult with a qualified eye care professional for proper diagnosis and treatment.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}