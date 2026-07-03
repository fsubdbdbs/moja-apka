// Babel config for Helios.
// - babel-preset-expo bundles the Reanimated/Worklets plugin automatically (SDK 54+).
// - `jsxImportSource: nativewind` + `nativewind/babel` enable Tailwind className support.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
