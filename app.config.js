const TEST_ADMOB_APP_IDS = {
  android: 'ca-app-pub-3940256099942544~3347511713',
  ios: 'ca-app-pub-3940256099942544~1458002511',
};

module.exports = ({ config }) => {
  const isProductionBuild =
    process.env.ADMOB_REQUIRE_REAL_ANDROID_ID === '1' ||
    process.env.EAS_BUILD_PROFILE === 'production';
  const androidAppId =
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID?.trim() ||
    (isProductionBuild ? null : TEST_ADMOB_APP_IDS.android);
  const iosAppId =
    process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID?.trim() ||
    (isProductionBuild ? undefined : TEST_ADMOB_APP_IDS.ios);

  if (
    isProductionBuild &&
    (!androidAppId || androidAppId === TEST_ADMOB_APP_IDS.android)
  ) {
    throw new Error(
      'Les builds Android de production exigent un EXPO_PUBLIC_ADMOB_ANDROID_APP_ID réel.',
    );
  }
  if (
    isProductionBuild &&
    process.env.EAS_BUILD_PLATFORM === 'ios' &&
    (!iosAppId || iosAppId === TEST_ADMOB_APP_IDS.ios)
  ) {
    throw new Error('Les builds iOS de production exigent un EXPO_PUBLIC_ADMOB_IOS_APP_ID réel.');
  }

  const plugins = (config.plugins ?? []).filter((plugin) => {
    const pluginName = Array.isArray(plugin) ? plugin[0] : plugin;
    return pluginName !== 'react-native-google-mobile-ads';
  });

  return {
    ...config,
    plugins: [
      ...plugins,
      [
        'react-native-google-mobile-ads',
        {
          androidAppId,
          iosAppId,
        },
      ],
    ],
  };
};