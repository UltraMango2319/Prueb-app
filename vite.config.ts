import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Load .env/.env.local so the server-side proxy can keep the NVIDIA key off the client.
  const env = loadEnv(mode, process.cwd(), '');
  const qwenKey = env.qwen_image_edit || env.NVIDIA_API_KEY;

  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: qwenKey
        ? {
            '/api/tryon': {
              target: 'https://ai.api.nvidia.com',
              changeOrigin: true,
              secure: true,
              headers: {
                Authorization: `Bearer ${qwenKey}`,
              },
              // Forward /api/tryon to the NVIDIA Qwen-Image-Edit endpoint unchanged.
              rewrite: (path) => path.replace(/^\/api\/tryon/, '/v1/genai/qwen/qwen-image-edit'),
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
