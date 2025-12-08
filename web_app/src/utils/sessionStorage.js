import { secureStorage } from './secureStorage';

const SESSION_STORAGE_KEY = 'anantaaraa_user_session';
const SESSION_TIMESTAMP_KEY = 'anantaaraa_session_timestamp';
const SESSION_EXPIRY_TIME = 30 * 24 * 60 * 60 * 1000;

export const saveSession = (userData) => {
  secureStorage.setItem(SESSION_STORAGE_KEY, userData);
  localStorage.setItem(SESSION_TIMESTAMP_KEY, Date.now().toString());
  return true;
};

export const loadSession = () => {
  const savedUser = secureStorage.getItem(SESSION_STORAGE_KEY);
  const savedTimestamp = localStorage.getItem(SESSION_TIMESTAMP_KEY);
  
  if (savedUser && savedTimestamp) {
    const timestamp = parseInt(savedTimestamp, 10);
    if (Date.now() - timestamp < SESSION_EXPIRY_TIME) {
      refreshSession();
      return savedUser;
    } else {
      clearSession();
      return null;
    }
  }
  return null;
};

export const clearSession = () => {
  secureStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem(SESSION_TIMESTAMP_KEY);
  return true;
};

export const refreshSession = () => {
  // We only update timestamp to keep session alive
  if (secureStorage.getItem(SESSION_STORAGE_KEY)) {
    localStorage.setItem(SESSION_TIMESTAMP_KEY, Date.now().toString());
    return true;
  }
  return false;
};