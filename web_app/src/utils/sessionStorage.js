// Session storage utility functions
const SESSION_STORAGE_KEY = 'anantaaraa_user_session';
const SESSION_TIMESTAMP_KEY = 'anantaaraa_session_timestamp';

// Session expiration time (30 days in milliseconds)
const SESSION_EXPIRY_TIME = 30 * 24 * 60 * 60 * 1000;

/**
 * Save user session to localStorage
 * @param {Object} userData - User data object to save
 */
export const saveSession = (userData) => {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(userData));
    localStorage.setItem(SESSION_TIMESTAMP_KEY, Date.now().toString());
    return true;
  } catch (error) {
    console.error('Error saving session:', error);
    return false;
  }
};

/**
 * Load user session from localStorage
 * @returns {Object|null} User data or null if not found/expired
 */
export const loadSession = () => {
  try {
    const savedUser = localStorage.getItem(SESSION_STORAGE_KEY);
    const savedTimestamp = localStorage.getItem(SESSION_TIMESTAMP_KEY);
    
    if (savedUser && savedTimestamp) {
      const timestamp = parseInt(savedTimestamp, 10);
      const now = Date.now();
      
      // Check if session is still valid (not expired)
      if (now - timestamp < SESSION_EXPIRY_TIME) {
        const userData = JSON.parse(savedUser);
        // Refresh timestamp to extend session
        refreshSession();
        return userData;
      } else {
        // Session expired, clear it
        clearSession();
        return null;
      }
    }
    return null;
  } catch (error) {
    console.error('Error loading session:', error);
    // Clear corrupted session data
    clearSession();
    return null;
  }
};

/**
 * Clear user session from localStorage
 */
export const clearSession = () => {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(SESSION_TIMESTAMP_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing session:', error);
    return false;
  }
};

/**
 * Refresh session timestamp to extend expiry
 */
export const refreshSession = () => {
  try {
    const savedUser = localStorage.getItem(SESSION_STORAGE_KEY);
    if (savedUser) {
      localStorage.setItem(SESSION_TIMESTAMP_KEY, Date.now().toString());
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error refreshing session:', error);
    return false;
  }
};

/**
 * Check if a valid session exists
 * @returns {boolean} True if valid session exists
 */
export const hasValidSession = () => {
  return loadSession() !== null;
};

