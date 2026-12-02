const { withGradleProperties } = require('@expo/config-plugins');

const PROPERTY_KEY = 'reactNativeArchitectures';
const PROPERTY_VALUE = 'armeabi-v7a,arm64-v8a';

module.exports = function withAndroidArchitectures(config) {
  return withGradleProperties(config, (cfg) => {
    const properties = cfg.modResults;
    const existing = properties.find(
      (item) => item.type === 'property' && item.key === PROPERTY_KEY
    );

    if (existing) {
      existing.value = PROPERTY_VALUE;
    } else {
      properties.push({
        type: 'property',
        key: PROPERTY_KEY,
        value: PROPERTY_VALUE,
      });
    }

    return cfg;
  });
};