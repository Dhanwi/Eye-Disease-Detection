import { AnalysisResult, UserDetails } from '@/types';

const API_ENDPOINT = 'https://1793-34-86-162-95.ngrok-free.app/predict';

export async function analyzeImage(
  imageFile: File,
  userDetails: UserDetails
): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append('file', imageFile);
  formData.append('user_name', userDetails.name);
  formData.append('user_email', userDetails.email);
  if (userDetails.role) {
    formData.append('user_role', userDetails.role);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
      headers: {
        'ngrok-skip-browser-warning': 'true', // Skip ngrok browser warning
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Analysis failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    
    return {
      prediction: data.prediction || 'Unknown',
      confidence: data.confidence || 0,
      details: data.details,
      recommendations: data.recommendations,
      heatmap: data.heatmap,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Analysis timed out. Please try again.');
      }
      throw error;
    }
    
    throw new Error('Failed to analyze image. Please check your connection and try again.');
  }
}

export function validateImageFile(file: File): string | null {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!allowedTypes.includes(file.type)) {
    return 'Please upload a JPEG or PNG image file.';
  }

  if (file.size > maxSize) {
    return 'Image size must be less than 10MB.';
  }

  return null;
}