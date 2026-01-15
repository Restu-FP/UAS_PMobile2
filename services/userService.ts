import { db } from '@/firebase/config';
import {
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    setDoc,
    updateDoc,
    where,
} from 'firebase/firestore';

export interface UserRecord {
  uid: string;
  nim?: string;
  name?: string;
  email?: string;
  phone?: string;
  profileImage?: string | null;
  createdAt?: string;
  lastLoginAt?: string;
  lastUpdatedAt?: string;
  khs?: any;
  transkrip?: any;
  jadwal?: any;
}

export const createUserDoc = async (uid: string, data: Partial<UserRecord>) => {
  try {
    const ref = doc(db, 'users', uid);
    const payload = {
      uid,
      ...data,
      createdAt: data.createdAt || new Date().toISOString(),
    };
    await setDoc(ref, payload, { merge: true });
    return true;
  } catch (error) {
    console.error('createUserDoc error:', error);
    return false;
  }
};

export const getUserDoc = async (uid: string): Promise<UserRecord | null> => {
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return snap.data() as UserRecord;
  } catch (error) {
    console.error('getUserDoc error:', error);
    return null;
  }
};

export const updateUserDoc = async (uid: string, data: Partial<UserRecord>) => {
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, data as any);
    return true;
  } catch (error) {
    console.error('updateUserDoc error:', error);
    return false;
  }
};

// Find user by NIM stored inside user doc (useful when NIM login needs to resolve email)
export const findUserByNim = async (nim: string): Promise<UserRecord | null> => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('nim', '==', nim));
    const snaps = await getDocs(q);
    if (snaps.size === 0) return null;
    const first = snaps.docs[0].data() as UserRecord;
    return first;
  } catch (error) {
    console.error('findUserByNim error:', error);
    return null;
  }
};
