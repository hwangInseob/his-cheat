/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // GitHub 저장소 이름에 맞게 설정 (https://<username>.github.io/<repo-name>/)
  basePath: '/his-cheat',
  assetPrefix: '/his-cheat/',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
