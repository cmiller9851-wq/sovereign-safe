import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
// Fail-closed: no simulated auth, no plaintext AsyncStorage, no import-time example storage.
export const BiometricsService = {
  MPC_SHARE_KEY: 'mpc_share_1_private',
  storeMpcKeyShare: async (keyShare) => {
    if (!keyShare) throw new Error('key share required');
    await SecureStore.setItemAsync(BiometricsService.MPC_SHARE_KEY, keyShare);
    return { success: true };
  },
  authenticateAndRetrieveShare: async () => {
    const [hasHardware, enrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]);
    if (!hasHardware || !enrolled) throw new Error('Biometric authentication unavailable');
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Authenticate to authorize transaction signing.' });
    if (!result.success) throw new Error('Biometric authentication failed or cancelled.');
    const keyShare = await SecureStore.getItemAsync(BiometricsService.MPC_SHARE_KEY);
    if (!keyShare) throw new Error('Key share not found in secure storage.');
    return keyShare;
  },
  isBiometricsAvailable: async () =>
    (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync()),
};
