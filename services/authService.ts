import { auth } from '@/firebase/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sendPasswordResetEmail as firebaseSendPasswordResetEmail, signOut } from 'firebase/auth';
import { findUserByNim } from './userService';

export const AUTH_STORAGE_KEY = 'USER_AUTH';
export const KHS_STORAGE_KEY = 'KHS_DATA';

interface AuthState {
  isLoggedIn: boolean;
  user?: any;
}

export const clearAuthData = async () => {
  try {
    await AsyncStorage.multiRemove([AUTH_STORAGE_KEY, KHS_STORAGE_KEY]);
    return true;
  } catch (error) {
    console.error('Error clearing auth data:', error);
    return false;
  }
};

export const loadAuthState = async (): Promise<AuthState> => {
  try {
    const authData = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    if (authData) {
      return JSON.parse(authData);
    }
    return { isLoggedIn: false };
  } catch (error) {
    console.error('Error loading auth state:', error);
    return { isLoggedIn: false };
  }
};

export const saveAuthState = async (state: AuthState): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Error saving auth state:', error);
    return false;
  }
};

export const handleLogout = async (): Promise<boolean> => {
  try {
    // 1. Sign out dari Firebase
    await signOut(auth);
    
    // 2. Clear local storage
    await clearAuthData();
    
    return true;
  } catch (error) {
    console.error('Logout error:', error);
    return false;
  }
};

// --- User profile helpers (persist simple mapping nim -> profile)
const USER_PROFILES_KEY = 'USER_PROFILES';

export interface UserProfile {
  nim: string;
  email: string;
  name?: string;
}

export const saveUserProfile = async (profile: UserProfile): Promise<boolean> => {
  try {
    const raw = await AsyncStorage.getItem(USER_PROFILES_KEY);
    const list: UserProfile[] = raw ? JSON.parse(raw) : [];

    // Replace existing entry with same nim
    const filtered = list.filter((p) => p.nim !== profile.nim);
    filtered.push(profile);

    await AsyncStorage.setItem(USER_PROFILES_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error saving user profile:', error);
    return false;
  }
};

export const getUserByNim = async (nim: string): Promise<UserProfile | null> => {
  try {
    const raw = await AsyncStorage.getItem(USER_PROFILES_KEY);
    if (!raw) return null;
    const list: UserProfile[] = JSON.parse(raw);
    return list.find((p) => p.nim === nim) || null;
  } catch (error) {
    console.error('Error reading user profiles:', error);
    return null;
  }
};

// Enhanced lookup: try local cache first, then Firestore. Cache Firestore result locally.
export const resolveUserByNim = async (nim: string): Promise<UserProfile | null> => {
  try {
    const local = await getUserByNim(nim);
    if (local) return local;

    // Fallback to Firestore lookup
    const remote = await findUserByNim(nim);
    if (!remote) return null;

    const profile: UserProfile = {
      nim: remote.nim || nim,
      email: remote.email || '',
      name: remote.name || undefined,
    };

    // Cache locally for faster future lookups
    try {
      const raw = await AsyncStorage.getItem(USER_PROFILES_KEY);
      const list: UserProfile[] = raw ? JSON.parse(raw) : [];
      const filtered = list.filter((p) => p.nim !== profile.nim);
      filtered.push(profile);
      await AsyncStorage.setItem(USER_PROFILES_KEY, JSON.stringify(filtered));
    } catch (e) {
      console.warn('Failed to cache remote profile locally:', e);
    }

    return profile;
  } catch (error) {
    console.error('resolveUserByNim error:', error);
    return null;
  }
};

export const sendPasswordReset = async (email: string): Promise<boolean> => {
  try {
    await firebaseSendPasswordResetEmail(auth, email);
    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return false;
  }
};