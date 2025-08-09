import { useState, useCallback } from 'react';

interface DownloadState {
  isDownloading: boolean;
  progress: number;
  error: string | null;
}

export const useVideoDownload = () => {
  const [downloadState, setDownloadState] = useState<DownloadState>({
    isDownloading: false,
    progress: 0,
    error: null,
  });

  const downloadVideo = useCallback(async () => {
    try {
      setDownloadState({
        isDownloading: true,
        progress: 0,
        error: null,
      });

      // Start the download request
      const response = await fetch('/api/render-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to download video');
      }

      // Get the video blob
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'evolution-video.mp4';
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setDownloadState({
        isDownloading: false,
        progress: 100,
        error: null,
      });

    } catch (error) {
      console.error('Download failed:', error);
      setDownloadState({
        isDownloading: false,
        progress: 0,
        error: error instanceof Error ? error.message : 'Download failed',
      });
    }
  }, []);

  const resetDownload = useCallback(() => {
    setDownloadState({
      isDownloading: false,
      progress: 0,
      error: null,
    });
  }, []);

  return {
    ...downloadState,
    downloadVideo,
    resetDownload,
  };
}; 