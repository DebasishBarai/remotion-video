import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    // Remotion webpack configuration
    config.resolve.alias = {
      ...config.resolve.alias,
    };
    
    // Handle ESM modules for Remotion
    config.resolve.extensionAlias = {
      ".js": [".js", ".ts", ".tsx"],
    };
    
    // Support for WebAssembly and other Remotion dependencies
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };
    
    // Handle media files
    config.module.rules.push({
      test: /\.(mp4|webm|ogg|mp3|wav|flac|aac)$/,
      use: {
        loader: 'file-loader',
        options: {
          publicPath: '/_next/static/media/',
          outputPath: 'static/media/',
        },
      },
    });

    return config;
  },
  // Enable transpilation of ESM packages
  transpilePackages: ['@remotion/player'],
  // Disable image optimization for external domains
  images: {
    domains: ['debb-bucket.s3.amazonaws.com'],
    unoptimized: true,
  },
};

export default nextConfig;
