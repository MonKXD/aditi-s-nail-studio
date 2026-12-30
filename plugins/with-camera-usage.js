const { withInfoPlist } = require('expo/config-plugins');

// VisionCamera 5 has no Expo config plugin, so the iPhone permission text is set here.
module.exports = (config) =>
  withInfoPlist(config, (c) => {
    c.modResults.NSCameraUsageDescription =
      'The camera shows nail looks on the hand. Live video stays on this phone.';
    return c;
  });
