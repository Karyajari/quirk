module.exports = {
  plugins: {
    '@stylexjs/postcss-plugin': {
      include: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'],
      useCSSLayers: { before: ['quirk'] },
      babelConfig: { babelrc: false, parserOpts: { plugins: ['typescript', 'jsx'] }, plugins: require('./babel.config.js').plugins },
    },
  },
};
