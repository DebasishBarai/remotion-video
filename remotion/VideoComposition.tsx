import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { imagesUrl } from '@/lib/objects';

interface CaptionItem {
  text: string;
  start: number;
  end: number;
  confidence: number;
  speaker: string | null;
}

interface Frame {
  imagePrompt: string;
  contentText: string;
}

interface VideoCompositionProps {
  frames: Frame[];
  audioUrl: string;
  caption: CaptionItem[];
}

export const VideoComposition: React.FC<VideoCompositionProps> = ({
  frames,
  audioUrl,
  caption,
}) => {
  const { durationInFrames, fps } = useVideoConfig();
  const frame = useCurrentFrame();
  
  // Calculate frames per image (equal distribution)
  const framesPerImage = Math.floor(durationInFrames / frames.length);
  
  // Determine current image index
  const currentImageIndex = Math.min(
    Math.floor(frame / framesPerImage),
    frames.length - 1
  );
  
  // Get current time in milliseconds
  const currentTimeMs = (frame / fps) * 1000;
  
  // Find current caption words
  const currentWords = caption.filter(
    (word) => word.start <= currentTimeMs && word.end > currentTimeMs
  );
  
  // Create caption text with only current word
  const renderCaptions = () => {
    // Find the currently playing word
    const currentWord = caption.find(
      (word) => word.start <= currentTimeMs && word.end > currentTimeMs
    );
    
    // If no word is currently playing, show nothing
    if (!currentWord) {
      return null;
    }
    
    // Calculate progress within the current word for smoother animation
    const wordProgress = Math.min(1, (currentTimeMs - currentWord.start) / (currentWord.end - currentWord.start));
    
    return (
      <span
        style={{
          color: '#FFD700', // Bright yellow for current word
          backgroundColor: 'rgba(255, 215, 0, 0.3)',
          padding: '4px 8px',
          borderRadius: '8px',
          border: '2px solid rgba(255, 215, 0, 0.6)',
          fontWeight: 'bold',
          textShadow: '0 0 12px rgba(255, 215, 0, 1), 2px 2px 4px rgba(0,0,0,0.9)',
          transform: 'scale(1.1)',
          display: 'inline-block',
          position: 'relative' as const,
          transition: 'all 0.15s ease-out',
        }}
      >
        {currentWord.text}
        <span
          style={{
            position: 'absolute' as const,
            bottom: '-2px',
            left: '0',
            height: '3px',
            backgroundColor: '#FFD700',
            width: `${wordProgress * 100}%`,
            transition: 'width 0.1s linear',
            borderRadius: '1px',
            boxShadow: '0 0 4px rgba(255, 215, 0, 0.8)',
          }}
        />
      </span>
    );
  };
  
  // Animation for image transitions
  const imageOpacity = interpolate(
    frame % framesPerImage,
    [0, 10, framesPerImage - 10, framesPerImage],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {/* Audio */}
      <Audio src={audioUrl} />
      
      {/* Background Image */}
      <AbsoluteFill>
        <Img
          src={imagesUrl[currentImageIndex]}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: imageOpacity,
          }}
        />
      </AbsoluteFill>
      

      
      {/* Live Captions in Center */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '60px 40px',
          background: 'linear-gradient(0deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.8) 100%)',
        }}
      >
        <div
          style={{
            color: 'white',
            fontSize: '48px',
            fontWeight: 'bold',
            textAlign: 'center',
            lineHeight: '1.2',
            fontFamily: 'Arial, sans-serif',
            textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
            maxWidth: '90%',
          }}
        >
          {renderCaptions()}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}; 