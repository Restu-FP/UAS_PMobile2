import { auth } from '@/firebase/config';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const AUTH_STORAGE_KEY = 'USER_AUTH';
const KHS_STORAGE_KEY = 'KHS_DATA';

export default function LogoutScreen() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const confirmLogout = () => {
    Alert.alert(
      'Konfirmasi Logout',
      'Apakah Anda yakin ingin keluar dari aplikasi?',
      [
        {
          text: 'Tidak',
          onPress: () => router.replace('/(tabs)/dashboard'),
          style: 'cancel',
        },
        {
          text: 'Ya',
          onPress: performLogout,
          style: 'destructive',
        },
      ],
      { cancelable: false }
    );
  };

  const performLogout = async () => {
    setIsLoggingOut(true);
    try {
      console.log('Memulai proses logout...');
      
      // 1. Clear all local storage first to prevent any data persistence
      await AsyncStorage.multiRemove([AUTH_STORAGE_KEY, KHS_STORAGE_KEY]);
      console.log('Local storage dibersihkan');
      
      // 2. Sign out dari Firebase
      await signOut(auth);
      console.log('Berhasil sign out dari Firebase');

      // 3. Force clear auth state
      auth.currentUser?.reload();
      
      // 4. Reset route dan redirect ke welcome page
      console.log('Mengarahkan ke halaman welcome...');
      setTimeout(() => {
        router.replace('/(tabs)/welcome');
      }, 1000);
      
    } catch (error) {
      console.error('Error during logout:', error);
      
      // Fallback logout - force cleanup
      try {
        await AsyncStorage.multiRemove([AUTH_STORAGE_KEY, KHS_STORAGE_KEY]);
        router.replace('/(tabs)/welcome');
      } catch (fallbackError) {
        console.error('Fallback logout error:', fallbackError);
      }
    }
  };

  if (isLoggingOut) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingCard}>
          <View style={styles.loadingIconContainer}>
            <ActivityIndicator size="large" color="#7C3AED" />
          </View>
          <Text style={styles.loadingTitle}>Sedang Logout...</Text>
          <Text style={styles.loadingSubtitle}>
            Mengamankan data dan mengakhiri sesi Anda
          </Text>
          <View style={styles.loadingProgress}>
            <View style={styles.progressBar}>
              <View style={styles.progressFill} />
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header dengan Icon */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="log-out" size={32} color="#EF4444" />
          </View>
          <Text style={styles.title}>Keluar dari Aplikasi</Text>
          <Text style={styles.subtitle}>
            Anda akan keluar dari akun Anda
          </Text>
        </View>

        {/* Warning Message */}
        <View style={styles.warningSection}>
          <View style={styles.warningIcon}>
            <Ionicons name="warning" size={20} color="#F59E0B" />
          </View>
          <View style={styles.warningContent}>
            <Text style={styles.warningTitle}>Perhatian</Text>
            <Text style={styles.warningText}>
              Setelah logout, Anda perlu login kembali untuk mengakses data akademik dan fitur lainnya.
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => router.replace('/(tabs)/dashboard')}
          >
            <Ionicons name="arrow-back" size={20} color="#64748B" />
            <Text style={styles.cancelButtonText}>Kembali</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.logoutButton]}
            onPress={performLogout}
          >
            <Ionicons name="log-out" size={20} color="#FFFFFF" />
            <Text style={styles.logoutButtonText}>Ya, Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Security Info */}
        <View style={styles.securityInfo}>
          <Ionicons name="shield-checkmark" size={16} color="#64748B" />
          <Text style={styles.securityText}>
            Data Anda akan diamankan dan disimpan dengan baik
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    width: '100%',
    maxWidth: 420,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FECACA',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
  },
  warningSection: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  warningIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  warningContent: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 4,
  },
  warningText: {
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  logoutButton: {
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  cancelButtonText: {
    color: '#64748B',
    fontSize: 16,
    fontWeight: '700',
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  securityText: {
    fontSize: 12,
    color: '#64748B',
    fontStyle: 'italic',
  },
  // Loading State Styles
  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 40,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  loadingIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#EDE9FE',
  },
  loadingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  loadingProgress: {
    width: '100%',
    alignItems: 'center',
  },
  progressBar: {
    width: '80%',
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '60%',
    backgroundColor: '#7C3AED',
    borderRadius: 3,
  },
});