const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(
    createProxyMiddleware('/api', {
      target: 'http://127.0.0.1:43100',
      changeOrigin: true,
      secure: false,
      pathRewrite: {
        '^/api': '/api'
      }
    })
  );
};
