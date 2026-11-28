import path from 'node:path'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
  reactStrictMode: true,
  images: { unoptimized: true },
  // A stray lockfile in the home directory would otherwise be taken as the workspace root.
  turbopack: { root: path.resolve('.') },
}

export default nextConfig
