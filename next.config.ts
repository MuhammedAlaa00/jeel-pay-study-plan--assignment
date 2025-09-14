import createNextIntlPlugin from "next-intl/plugin";
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const nextConfig = {
  turbopack: {
    root: "./",
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};
export default withNextIntl(nextConfig);
