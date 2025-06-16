import { HistoryEntry, UserDetails, AnalysisResult } from '@/types';

const STORAGE_KEY = 'eye-detection-history';
const MAX_HISTORY_ITEMS = 10;

export function saveToHistory(
  userDetails: UserDetails,
  result: AnalysisResult,
  imageName: string
): void {
  try {
    const historyEntry: HistoryEntry = {
      id: Date.now().toString(),
      userDetails,
      result,
      imageName,
      timestamp: new Date().toISOString(),
    };

    const existingHistory = getHistory();
    const updatedHistory = [historyEntry, ...existingHistory].slice(0, MAX_HISTORY_ITEMS);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Failed to save to history:', error);
  }
}

export function getHistory(): HistoryEntry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load history:', error);
    return [];
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear history:', error);
  }
}