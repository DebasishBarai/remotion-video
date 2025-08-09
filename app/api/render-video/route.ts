import { NextRequest, NextResponse } from 'next/server';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import { frames, audioUrl, caption } from '@/lib/objects';

export async function POST(request: NextRequest) {
  try {
    console.log('Starting video render process...');
    
    // Calculate total duration from audio captions
    const totalDurationInFrames = Math.ceil((caption[caption.length - 1]?.end || 27000) / 1000 * 30);
    
    // Create a temporary output directory
    const outputDir = path.join(process.cwd(), 'tmp');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const outputPath = path.join(outputDir, `video-${Date.now()}.mp4`);
    
    // Bundle the Remotion project
    console.log('Bundling Remotion project...');
    const bundleLocation = await bundle({
      entryPoint: path.join(process.cwd(), 'remotion/Root.tsx'),
      onProgress: (progress) => {
        console.log(`Bundle progress: ${Math.round(progress * 100)}%`);
      },
    });
    
    // Get composition
    console.log('Getting composition...');
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: 'VideoComposition',
      inputProps: {
        frames,
        audioUrl,
        caption,
      },
    });
    
    // Render the video
    console.log('Rendering video...');
    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: 'h264',
      outputLocation: outputPath,
      inputProps: {
        frames,
        audioUrl,
        caption,
      },
      onProgress: ({ progress }) => {
        console.log(`Render progress: ${Math.round(progress * 100)}%`);
      },
    });
    
    // Read the rendered video file
    const videoBuffer = fs.readFileSync(outputPath);
    
    // Clean up the temporary file
    fs.unlinkSync(outputPath);
    
    console.log('Video render completed successfully');
    
    // Return the video file
    return new NextResponse(videoBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': 'attachment; filename="evolution-video.mp4"',
        'Content-Length': videoBuffer.length.toString(),
      },
    });
    
  } catch (error) {
    console.error('Error rendering video:', error);
    return NextResponse.json(
      { error: 'Failed to render video', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 