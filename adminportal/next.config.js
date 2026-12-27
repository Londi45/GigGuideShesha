const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});
const moment = require('moment');
const isProd = process.env.NODE_ENV === 'production';

// What a page of Gig Guide may load and who may show it in a frame. Shesha's forms run small scripts that admins
// write, which needs 'unsafe-eval'. The backend has its own address, so every https address is allowed there.
const policy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  "img-src 'self' data: blob: https: http://localhost:*",
  "font-src 'self' data:",
  "connect-src 'self' https: wss: http://localhost:* ws://localhost:*",
  "frame-src https://accounts.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: policy },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // "Near me" asks for the location. Nothing needs the camera or the microphone.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), payment=(), geolocation=(self)' },
  // Google's sign-in window has to be able to answer
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  // Browsers only listen to this over https
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
];

const nextConfig = () => {
  const env = {
    NEXT_APP_ENV: process.env.NEXT_APP_ENV ?? 'dev',
    //NEXT_APP_API_HOST: process.env.NEXT_APP_API_HOST,
  };
  /** @type {import('next').NextConfig} */
  const config = {
    //output: 'standalone',
    reactStrictMode: false, 
    transpilePackages: [
      'antd',
      '@ant-design',
      'ant-design',
      'rc-align',
      'rc-cascader',
      'rc-checkbox',
      'rc-collapse',
      'rc-dialog',
      'rc-drawer',
      'rc-dropdown',
      'rc-field-form',
      'rc-image',
      'rc-input',
      'rc-input-number',
      'rc-mentions',
      'rc-menu',
      'rc-motion',
      'rc-notification',
      'rc-overflow',
      'rc-pagination',
      'rc-picker',
      'rc-progress',
      'rc-rate',
      'rc-resize-observer',
      'rc-segmented',
      'rc-select',
      'rc-slider',
      'rc-steps',
      'rc-switch',
      'rc-table',
      'rc-tabs',
      'rc-textarea',
      'rc-tooltip',
      'rc-tree',
      'rc-tree-select',
      'rc-trigger',
      'rc-upload',
      'rc-util',
      'rc-virtual-list'],
    poweredByHeader: false,
    headers: async () => [{ source: '/:path*', headers: securityHeaders }],
    // Shesha's own account pages. Gig Guide has its own.
    redirects: async () => [{ source: '/no-auth/:path*', destination: '/sign-in', permanent: false }],
    productionBrowserSourceMaps: false,
    env,
    compiler: {
      // Remove `console.*` output except `console.error`
      removeConsole: isProd
        ? {
          exclude: ['error'],
        }
        : false,
      // Uncomment this to suppress all logs.
      // removeConsole: true,
    },
  };
  return withBundleAnalyzer(
    config, {
    debug: !isProd,
    environment: process.env.NODE_ENV,
    release: `${process.env.NODE_ENV}@${moment().format('YYYY-MM-DD HH:mm')}`,
  }
  );
};

module.exports = nextConfig;
