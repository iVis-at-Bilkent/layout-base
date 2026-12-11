const path = require('path');
const pkg = require('./package.json');
const camelcase = require('camelcase');
const process = require('process');
const env = process.env;
const NODE_ENV = env.NODE_ENV;
const MIN = env.MIN;
const PROD = NODE_ENV === 'production';

let config = {
  mode: PROD ? 'production' : 'development',
  devtool: PROD ? false : 'inline-source-map',
  entry: './index.js',
  target: ['web', 'es5'],
  output: {
    path: path.join( __dirname ),
    filename: 'layout-base.js',
    library: camelcase( pkg.name ),
    libraryTarget: 'umd',
    globalObject: 'this'
  },
  module: {
    rules: [
      { test: /\.js$/, exclude: /node_modules/, use: 'babel-loader' }
    ]
  },
  optimization: {
    minimize: MIN ? true : false
  }
};

module.exports = config;
