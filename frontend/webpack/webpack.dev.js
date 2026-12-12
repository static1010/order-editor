const { merge } = require('webpack-merge');
const common = require('./webpack.common');

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:7329';

module.exports = merge(common, {
  mode: 'development',
  devtool: 'inline-source-map',
  devServer: {
    port: 8833,
    hot: true,
    open: false,
    // The backend runs separately; the browser only talks to this dev server
    proxy: [{ context: ['/api'], target: BACKEND_URL }]
  }
});
