export interface UserDetails {
  name: string;
  email: string;
  role?: 'patient' | 'doctor';
}

export interface AnalysisResult {
  prediction: string;
  confidence: number;
  details?: string;
  recommendations?: string[];
  heatmap?: string; // Base64 encoded image or URL
  timestamp: string;
}

export interface UploadState {
  isUploading: boolean;
  progress: number;
  error: string | null;
}

export interface HistoryEntry {
  id: string;
  userDetails: UserDetails;
  result: AnalysisResult;
  imageName: string;
  timestamp: string;
}