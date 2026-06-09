const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  // publicPath: './',
  publicPath: './',
  transpileDependencies: true,
  lintOnSave: false,
  configureWebpack: {
    resolve: {
      fallback: {
        "stream": require.resolve("stream-browserify"),
        "fs": false,
        "os": false,
        "path": false,
      }
    }
  }
});
