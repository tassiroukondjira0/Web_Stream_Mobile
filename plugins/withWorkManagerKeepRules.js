const fs = require('fs/promises');
const path = require('path');
const { withDangerousMod } = require('@expo/config-plugins');

const KEEP_RULES_MARKER = '# Keep the WorkManager Room database constructor used through reflection.';
const KEEP_RULES = `${KEEP_RULES_MARKER}
-keep class androidx.work.impl.WorkDatabase_Impl {
    public <init>();
}`;

module.exports = function withWorkManagerKeepRules(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const proguardRulesPath = path.join(
        config.modRequest.platformProjectRoot,
        'app',
        'proguard-rules.pro'
      );
      const proguardRules = await fs.readFile(proguardRulesPath, 'utf8');

      if (!proguardRules.includes(KEEP_RULES_MARKER)) {
        await fs.writeFile(
          proguardRulesPath,
          `${proguardRules.trimEnd()}\n\n${KEEP_RULES}\n`,
          'utf8'
        );
      }

      return config;
    },
  ]);
};