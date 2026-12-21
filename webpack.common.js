const HtmlWebpackPlugin = require('html-webpack-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin')

const webpack = require('webpack')
const path = require('path')

module.exports = {
  entry: {
    miniapp: './src/miniapp.jsx'
  },
  output: {
    filename: '[name].js',
    // Сборка — в docs, как в шаблоне: эту папку можно отдать через GitHub Pages.
    // Пути относительные, поэтому мини-апп работает из любой папки (GitHub Pages, хостинг ВК)
    path: path.resolve(__dirname, 'docs'),
    publicPath: '',
    clean: true
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/i,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react']
          }
        }
      },
      {
        test: /\.css$/,
        exclude: /node_modules/,
        use: [MiniCssExtractPlugin.loader, 'css-loader', 'postcss-loader']
      },
      {
        test: /\.html$/i,
        loader: 'html-loader'
      },
      {
        test: /\.(png|jpg|jpeg|gif|svg|webp)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'images/[hash][ext][query]'
        }
      },
      {
        test: /\.(ttf|otf|woff|woff2)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'fonts/[hash][ext][query]'
        }
      }
    ]
  },
  plugins: [
    new MiniCssExtractPlugin(),

    // Адрес сайта «Изнанки» с API (отдельный репозиторий iznanka).
    // По умолчанию — сайт, запущенный локально; для публикации: API_BASE_URL=https://… yarn build
    new webpack.DefinePlugin({
      API_BASE_URL: JSON.stringify(process.env.API_BASE_URL || 'http://localhost:3000')
    }),

    new HtmlWebpackPlugin({
      hash: true,
      scriptLoading: 'blocking',
      template: './src/miniapp.html',
      filename: './index.html',
      chunks: ['miniapp']
    })
  ],
  optimization: {
    // '...' — оставить и стандартное сжатие JS: без него miniapp.js весил 650 КБ вместо ~200
    minimizer: ['...', new CssMinimizerPlugin()]
  },
  resolve: {
    extensions: ['.js', '.jsx'],
    fallback: {
      stream: require.resolve('stream-browserify')
    }
  }
}
