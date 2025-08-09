"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { VideoPlayer } from './VideoPlayer';
import { useVideoDownload } from '@/hooks/useVideoDownload';

interface VideoDialogProps {
  triggerText?: string;
  title?: string;
  description?: string;
}

export const VideoDialog: React.FC<VideoDialogProps> = ({
  triggerText = "Play Video",
  title = "Evolution Video",
  description = "Watch the story of human evolution unfold",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isDownloading, error, downloadVideo, resetDownload } = useVideoDownload();

  const handleDownload = async () => {
    resetDownload();
    await downloadVideo();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5">
          {triggerText}
        </button>
      </DialogTrigger>
      <DialogContent 
        className="max-w-[95vw] max-h-[95vh] w-fit p-4 overflow-auto flex flex-col items-center"
        showCloseButton={true}
      >
        <DialogHeader className="pb-4 w-full">
          <DialogTitle className="text-center text-lg">{title}</DialogTitle>
          <DialogDescription className="text-center text-sm">
            {description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex justify-center items-center w-full">
          <VideoPlayer width={380} height={675} />
        </div>
        
        {/* Download Section */}
        <div className="flex flex-col items-center gap-3 mt-4 w-full">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="rounded-full border border-solid border-blue-500 bg-blue-500 text-white transition-colors flex items-center justify-center gap-2 hover:bg-blue-600 disabled:bg-gray-400 disabled:border-gray-400 disabled:cursor-not-allowed font-medium text-sm h-10 px-6"
          >
            {isDownloading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Rendering Video...
              </>
            ) : (
              <>
                📥 Download Video
              </>
            )}
          </button>
          
          {error && (
            <div className="text-red-500 text-sm text-center max-w-xs">
              {error}
            </div>
          )}
          
          {isDownloading && (
            <div className="text-xs text-gray-600 text-center max-w-xs">
              This may take a few minutes. The video is being rendered on the server.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}; 