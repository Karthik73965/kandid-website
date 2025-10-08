import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    async rewrites() {
        return [
            {
                source: '/api/:path*', // The path your Next.js app will request
                destination: 'https://qnk665qs-8081.inc1.devtunnels.ms/:path*', // The actual API endpoint
            },
        ];
    },
    reactStrictMode: false
};

export default nextConfig;
