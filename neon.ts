import { defineConfig } from '@neon/config/v1';

export default defineConfig({
  preview: {
    realtime: {
      allowedOrigins: [
        'http://localhost:3000',
        'http://localhost:5173',
        'https://ais-dev-prmrfxxy4fo6kp4rhe6n3m-698355947642.asia-northeast1.run.app',
        'https://ais-pre-prmrfxxy4fo6kp4rhe6n3m-698355947642.asia-northeast1.run.app',
      ],
    },
  },
  auth: false,
  branch: (branch) => {
    if (branch.isDefault) {
      return {};
    }
    if (!branch.exists) {
      return { ttl: '7d' };
    }
    return {};
  },
});
