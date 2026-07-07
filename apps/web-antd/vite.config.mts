import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      server: {
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, '/v1'),
            // 真实后端API地址
            target: 'http://gxcah.com:8077',
            ws: true,
          },
          '/upload': {
            changeOrigin: true,
            target: 'http://gxcah.com:8077',
          },
        },
      },
    },
  };
});
