import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  // Pin the dev/build root to this project. There's an unrelated lockfile higher
  // up the filesystem, which Turbopack would otherwise infer as the workspace
  // root. No custom webpack config — Turbopack is the default builder in Next 16.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
