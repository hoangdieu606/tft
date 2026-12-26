import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [new URL('https://ddragon.leagueoflegends.com/cdn/**'), new URL('https://ddragon.dakgg.net/profileicon/**'), new URL('https://tft-data.dakgg.net/tactician/**')],
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
