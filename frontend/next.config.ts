const nextConfig = {
  rewrites: async () => {
    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: "http://localhost:3001/:path*",
        },
      ],
    };
  },
};

export default nextConfig;
