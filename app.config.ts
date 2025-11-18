// app.config.ts
import { ExpoConfig } from 'expo/config';

// Import your existing app.json
const appJson = require('./app.json');

// Type for environment-specific extras
interface ExtraConfig {
  profile: 'development' | 'preview' | 'production';
}

// Configuration function with type safety
module.exports = ({ config }: { config: ExpoConfig }): ExpoConfig => {
  const profile =
    (process.env.EAS_BUILD_PROFILE as ExtraConfig['profile']) || 'development';

  return {
    ...appJson.expo,
    name: profile === 'production' ? 'DMTHUB' : 'DMTHUB Test',
    scheme: 'dmthub',
    extra: {
      ...appJson.expo.extra,
      profile,
      easUpdateChannel: profile,
    },
    updates: {
      ...appJson.expo.updates,
      channel: profile,
      requestHeaders: {
        'expo-channel-name': profile,
      },
    },
  };
};
