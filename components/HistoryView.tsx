'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { HistoryEntry } from '@/types';
import { getHistory, clearHistory } from '@/lib/storage';
import { 
  ArrowLeft, 
  Clock, 
  User,
  Mail,
  FileImage,
  Trash2,
  History,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface HistoryViewProps {
  onBack: () => void;
}

export function HistoryView({ onBack }: HistoryViewProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadHistory = () => {
      const historyData = getHistory();
      setHistory(historyData);
      setIsLoading(false);
    };

    loadHistory();
  }, []);

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all history? This action cannot be undone.')) {
      clearHistory();
      setHistory([]);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse-soft">
            <History className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          </div>
          <p className="text-gray-600">Loading history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-slide-up">
      {/* Header */}
      <Card className="glass-morphism">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <History className="w-6 h-6 text-blue-600" />
              <div>
                <CardTitle className="text-xl font-bold text-gray-800">Analysis History</CardTitle>
                <CardDescription className="text-gray-600">
                  {history.length} {history.length === 1 ? 'analysis' : 'analyses'} stored locally
                </CardDescription>
              </div>
            </div>
            {history.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearHistory}
                className="flex items-center gap-2 text-red-600 hover:text-red-700 border-red-200"
              >
                <Trash2 className="w-4 h-4" />
                Clear All
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* History Items */}
      {history.length === 0 ? (
        <Card className="glass-morphism">
          <CardContent className="p-12 text-center">
            <div className="space-y-4">
              <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                <History className="w-10 h-10 text-gray-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Analysis History</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  Your analysis history will appear here after you complete your first eye disease detection.
                </p>
              </div>
              <Button
                onClick={onBack}
                className="medical-gradient hover:opacity-90 transition-opacity"
              >
                Start Analysis
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {history.map((entry) => (
            <Card key={entry.id} className="glass-morphism hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left Section: Main Info */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 medical-gradient rounded-full flex items-center justify-center">
                          <FileImage className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800">
                            {entry.result.prediction}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {entry.imageName}
                          </p>
                        </div>
                      </div>
                      <Badge 
                        className={`${getConfidenceColor(entry.result.confidence)} border`}
                        variant="outline"
                      >
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {entry.result.confidence}%
                      </Badge>
                    </div>

                    {/* Patient Info */}
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        <span>{entry.userDetails.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        <span>{entry.userDetails.email}</span>
                      </div>
                      {entry.userDetails.role && (
                        <div className="flex items-center gap-1">
                          <Badge variant="secondary" className="text-xs">
                            {entry.userDetails.role}
                          </Badge>
                        </div>
                      )}
                    </div>

                    {/* Analysis Details */}
                    {entry.result.details && (
                      <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">
                        {entry.result.details}
                      </p>
                    )}
                  </div>

                  {/* Right Section: Timestamp */}
                  <div className="flex items-center gap-2 text-sm text-gray-500 lg:flex-col lg:text-right">
                    <Clock className="w-4 h-4" />
                    <div>
                      <div>{new Date(entry.timestamp).toLocaleDateString()}</div>
                      <div>{new Date(entry.timestamp).toLocaleTimeString()}</div>
                    </div>
                  </div>
                </div>

                {/* Recommendations */}
                {entry.result.recommendations && entry.result.recommendations.length > 0 && (
                  <>
                    <Separator className="my-4" />
                    <div className="space-y-2">
                      <h4 className="font-medium text-gray-700 text-sm">Recommendations:</h4>
                      <ul className="space-y-1">
                        {entry.result.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Disclaimer */}
      {history.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">Medical Disclaimer</p>
                <p>
                  These AI analyses are for informational purposes only. Please consult with a qualified 
                  eye care professional for proper diagnosis and treatment.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}