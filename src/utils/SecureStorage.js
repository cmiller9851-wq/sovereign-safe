import * as SecureStore from 'expo-secure-store';
// Fail-closed: secrets only in OS keychain/keystore. Never AsyncStorage (plaintext).
const SecureStorage = {
  setItem: async (key, value) => { await SecureStore.setItemAsync(key, value); },
  getItem: async (key) => SecureStore.getItemAsync(key),
  deleteItem: async (key) => SecureStore.deleteItemAsync(key),
};
export default SecureStorage;
