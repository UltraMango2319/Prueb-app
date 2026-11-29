import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pruebatelo.app',
  appName: 'Pruebatelo',
  webDir: 'dist',
  plugins: {
    GoogleAuth: {
      scopes: ['profile', 'email', 'https://www.googleapis.com/auth/drive.appdata'],
      serverClientId: '654003358818-nueosekigtm6e8pfsuufj7i7s0am8i4l.apps.googleusercontent.com',
      forceCodeForRefreshToken: true,
    },
  },
};

export default config;
