import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

// next.config.js
module.exports = {
  images: {
    // remotePatterns: [
    //   { protocol: "https", hostname: "example.com" },
    //   // thêm các domain ảnh thật sự dùng
    //   {
    //     protocol: "http",          // vì đang là http
    //     hostname: "localhost",
    //     port: "8000",              // cổng API
    //     pathname: "/**",           // cho phép mọi đường dẫn ảnh
    //   },
    //   {
    //     protocol: "http",
    //     hostname: "127.0.0.1",
    //     port: "8000",
    //     pathname: "/**",
    //   },
    // ], // khi lên cùng 1 host lấy cái trên né
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'sieuthivina.com',
        port: '',
        pathname: '/**',
      },
    ],
    // remotePatterns: [
    //   {
    //     protocol: 'http',
    //     hostname: '148.230.100.215',
    //     port: '',
    //     pathname: '/**',
    //   },
    // ],
  },
};

export default nextConfig;
