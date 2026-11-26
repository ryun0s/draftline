export function decideRoute({ charCount, mode, onDeviceStatus }) {
  switch (mode) {
    case 'auto':
      if (charCount < 3000) {
        return {
          sdkMode: 'prefer_on_device',
          engine: 'on-device',
          reason: 'Short draft - on-device first (private, works offline)',
        };
      }
      return {
        sdkMode: 'only_in_cloud',
        engine: 'cloud',
        reason: 'Long text -> cloud',
      };
    case 'private':
      if (onDeviceStatus === 'unavailable') {
        return {
          blocked: true,
          reason: 'On-device model is not available in this browser',
        };
      }
      return {
        sdkMode: 'only_on_device',
        engine: 'on-device',
        reason: 'Private mode selected',
      };
    case 'cloud':
      return {
        sdkMode: 'only_in_cloud',
        engine: 'cloud',
        reason: 'Cloud mode selected',
      };
    default:
      throw new RangeError('Unknown routing mode');
  }
}
