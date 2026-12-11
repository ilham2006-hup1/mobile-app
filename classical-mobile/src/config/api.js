import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Automatically resolves the Express backend URL (port 5000):
 * - Web: http://localhost:5000/api
 * - Expo Go (physical phone): uses the dev machine's LAN IP provided by Expo
 * - Android Emulator: http://10.0.2.2:5000/api
 * - iOS Simulator: http://localhost:5000/api
 */
function resolveApiBaseUrl() {
  if (Platform.OS === 'web') {
    return 'http://localhost:5000/api';
  }

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    '';

  if (hostUri) {
    const lanHost = hostUri.split(':')[0];
    if (lanHost && lanHost !== 'localhost' && lanHost !== '127.0.0.1') {
      return `http://${lanHost}:5000/api`;
    }
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }

  return 'http://localhost:5000/api';
}

export const API_BASE_URL = resolveApiBaseUrl();

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!response.ok) {
    const message = (data && data.message) || `HTTP Error ${response.status}`;
    throw new Error(message);
  }

  return data;
}
