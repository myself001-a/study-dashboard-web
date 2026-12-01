const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  // GitHub Pages 部署时由 CI 注入 /仓库名/，本地与 Vercel 默认 /
  publicPath: process.env.VUE_APP_PUBLIC_PATH || '/',
  devServer: {
    proxy: {
      '/api': {
        // 后端地址
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
})