import { handleLogout as serviceLogout } from '@/services/authService';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity } from 'react-native';

interface LogoutHandlerProps {
  onLogoutSuccess?: () => void;
  style?: any;
  showIcon?: boolean;
}

export const LogoutHandler: React.FC<LogoutHandlerProps> = ({
  onLogoutSuccess,
  style,
  showIcon = true,
}) => {
  const router = useRouter();

  const handleLogout = () => {
    // If parent provided a logout handler, delegate to it (it should handle confirmation)
    if (onLogoutSuccess) {
      try {
        // call without awaiting so UI remains responsive — parent may return a Promise
        const res = onLogoutSuccess();
        // if parent returned a Promise we won't await it here to avoid double prompts
        return;
      } catch (cbErr) {
        console.warn('Error calling parent logout handler:', cbErr);
        // fallback to local logout dialog below
      }
    }

    Alert.alert(
      'Konfirmasi Logout',
      'Apakah Anda yakin ingin keluar?',
      [
        {
          text: 'Batal',
          style: 'cancel',
          onPress: () => console.log('Logout dibatalkan'),
        },
        {
          text: 'Ya, Keluar',
          style: 'destructive',
          onPress: async () => {
            try {
              await serviceLogout();
              try { router.replace('/(tabs)/welcome'); } catch (navErr) { console.warn('Navigation after logout failed:', navErr); }
              Alert.alert('Berhasil', 'Anda telah keluar dari akun', [{ text: 'OK' }]);
            } catch (error) {
              console.error('Logout error:', error);
              try { await serviceLogout(); router.replace('/(tabs)/welcome'); } catch (fallbackErr) { console.error('Fallback after logout failed:', fallbackErr); }
              Alert.alert('Perhatian', 'Terjadi kesalahan, tetapi Anda tetap akan keluar dari akun.', [{ text: 'OK' }]);
            }
          }
        }
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[styles.logoutButton, style]}
      onPress={handleLogout}
      activeOpacity={0.7}
    >
      {showIcon && <Text style={styles.logoutIcon}>🚪</Text>}
      <Text style={styles.logoutText}>Keluar</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  logoutIcon: {
    fontSize: 18,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DC2626',
  },
});