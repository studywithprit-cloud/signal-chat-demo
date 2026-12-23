import CryptoJS from 'crypto-js';

// Generate a random AES key for a chat room
export const generateRoomKey = () => {
  return CryptoJS.lib.WordArray.random(32).toString(); // 256-bit key
};

// Encrypt message
export const encryptMessage = (message, key) => {
  return CryptoJS.AES.encrypt(message, key).toString();
};

// Decrypt message
export const decryptMessage = (encryptedMessage, key) => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedMessage, key);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('Decryption failed:', error);
    return '[Decryption Error]';
  }
};