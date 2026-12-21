// Мини-апп на localhost:5173 берёт данные у сайта на localhost:3000.
// Этот адрес разрешён в проекте сайта: config/initializers/cors.rb (MINIAPP_ORIGINS)
const { merge } = require('webpack-merge')
const common = require('./webpack.common.js')
const path = require('path')

module.exports = merge(common, {
  mode: 'development',
  devtool: 'inline-source-map',
  devServer: {
    static: './dev_build',
    port: 5173,
    open: true
  },
  output: {
    path: path.resolve(__dirname, 'dev_build')
  }
})
