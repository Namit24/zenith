/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // Allow API calls to the Python backend
    async rewrites() {
        return [
            {
                source: '/api/agent/:path*',
                destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/:path*`,
            },
        ];
    },
};

export default nextConfig;
