/** @type {import('next').NextConfig} */
const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig = {
  reactStrictMode: true,
  ...(isGitHubPages
    ? {
        output: "export",
        basePath: "/metaphysics-workbench",
        assetPrefix: "/metaphysics-workbench/",
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
