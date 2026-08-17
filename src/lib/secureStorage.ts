import "react-native-get-random-values";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import * as aesjs from "aes-js";

function encryptionKeyName(key: string) {
  return `${key}-encryption-key`;
}

async function getOrCreateEncryptionKey(key: string): Promise<Uint8Array> {
  const existing = await SecureStore.getItemAsync(encryptionKeyName(key));
  if (existing) return aesjs.utils.hex.toBytes(existing);

  const generated = crypto.getRandomValues(new Uint8Array(32));
  await SecureStore.setItemAsync(encryptionKeyName(key), aesjs.utils.hex.fromBytes(generated));
  return generated;
}

// AES key lives in the Keychain/Keystore (small, size-limited); the encrypted payload lives in AsyncStorage (large, unlimited).
export const encryptedStorage = {
  async getItem(key: string): Promise<string | null> {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    const encryptionKey = await SecureStore.getItemAsync(encryptionKeyName(key));
    if (!encryptionKey) return null;

    const cipher = new aesjs.ModeOfOperation.ctr(aesjs.utils.hex.toBytes(encryptionKey), new aesjs.Counter(1));
    const decryptedBytes = cipher.decrypt(aesjs.utils.hex.toBytes(raw));
    return aesjs.utils.utf8.fromBytes(decryptedBytes);
  },

  async setItem(key: string, value: string): Promise<void> {
    const encryptionKey = await getOrCreateEncryptionKey(key);
    const cipher = new aesjs.ModeOfOperation.ctr(encryptionKey, new aesjs.Counter(1));
    const encryptedBytes = cipher.encrypt(aesjs.utils.utf8.toBytes(value));
    await AsyncStorage.setItem(key, aesjs.utils.hex.fromBytes(encryptedBytes));
  },

  async removeItem(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
    await SecureStore.deleteItemAsync(encryptionKeyName(key));
  }
};
