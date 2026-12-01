import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Load .env/.env.local so the server-side proxy can keep the NVIDIA key off the client.
  const env = loadEnv(mode, process.cwd(), '');
  const nvidiaKey = env.NVIDIA_API_KEY;

  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: nvidiaKey
        ? {
            '/api/tryon': {
              target: 'https://ai.api.nvidia.com',
              changeOrigin: true,
              secure: true,
              headers: {
                Authorization: `Bearer ${nvidiaKey}`,
              },
              // Forward /api/tryon to the NVIDIA GenAI endpoint unchanged.
              rewrite: (path) => path.replace(/^\/api\/tryon/, '/v1/genai/black-forest-labs/flux-3-image-klein'),
            },
          }
        : {},
    },
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    }
  };
});
