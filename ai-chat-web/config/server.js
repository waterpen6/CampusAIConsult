export default {
  allowedHosts: [
    '*.cpolar.top', // 允许所有 cpolar.top 的子域名
    'localhost',
  ],
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
}
