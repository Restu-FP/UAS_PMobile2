import EditProfileModal from '@/components/EditProfileModal';
import { storage } from '@/firebase/config';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const AUTH_STORAGE_KEY = 'USER_AUTH';

interface ProfileScreenProps {
  userData?: any;
  onUpdateUserData?: (data: any) => void;
}

export default function ProfileScreen({ userData: initialUserData, onUpdateUserData }: ProfileScreenProps) {
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [userData, setUserData] = useState(initialUserData || {
    name: 'Ahmadhan Syafiere',
    email: 'ahmadhan@example.com',
    nim: '232505010',
    phone: '+6281234567890',
    profileImage: null
  });
  const [isSaving, setIsSaving] = useState(false);

  // Load user data dari AsyncStorage saat komponen dimount
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const storedData = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (storedData) {
        const { user } = JSON.parse(storedData);
        setUserData(user);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  // Fungsi untuk memilih foto dari gallery
  const pickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin diperlukan', 'Izin akses gallery diperlukan untuk memilih foto profil.');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0];
        // Simpan foto profil
        await handleSaveProfile({ profileImage: selectedImage.uri });
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Gagal memilih foto. Silakan coba lagi.');
    }
  };

  // Fungsi untuk mengambil foto dengan kamera
  const takePhoto = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin diperlukan', 'Izin akses kamera diperlukan untuk mengambil foto.');
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const takenPhoto = result.assets[0];
        // Simpan foto profil
        await handleSaveProfile({ profileImage: takenPhoto.uri });
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Gagal mengambil foto. Silakan coba lagi.');
    }
  };

  // Tampilkan opsi untuk memilih atau mengambil foto
  const showImagePickerOptions = () => {
    Alert.alert(
      'Ubah Foto Profil',
      'Pilih sumber foto:',
      [
        {
          text: 'Ambil Foto',
          onPress: takePhoto,
        },
        {
          text: 'Pilih dari Gallery',
          onPress: pickImage,
        },
        {
          text: 'Batal',
          style: 'cancel',
        },
      ]
    );
  };

  const handleSaveProfile = async (newData: any) => {
    setIsSaving(true);
    try {
      console.log('Memulai proses penyimpanan profil...');
      const { updateUserDoc } = await import('@/services/userService');

      const updatedData = { ...userData, ...newData };
      // Immediately reflect changes in UI
      setUserData(updatedData);

      // Persist to AsyncStorage immediately
      try {
        const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (stored) {
          const authData = JSON.parse(stored);
          authData.user = updatedData;
          await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
        } else {
          await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ isLoggedIn: true, user: updatedData }));
        }
        console.log('Profil disimpan ke AsyncStorage (immediate)');
      } catch (e) {
        console.warn('Gagal menyimpan ke AsyncStorage:', e);
      }

      // Persist non-image fields to Firestore immediately if possible
      if (userData?.uid) {
        try {
          const payload: any = {
            name: updatedData.name,
            phone: updatedData.phone,
            lastUpdatedAt: new Date().toISOString(),
          };
          await updateUserDoc(userData.uid, payload);
          console.log('Non-image fields disimpan ke Firestore');
        } catch (e) {
          console.warn('Gagal menyimpan non-image fields ke Firestore:', e);
        }
      }

      // If the new profile image is a local uri and user is logged in, upload in background
      const newImage = newData.profileImage;
      const shouldUploadImage = newImage && typeof newImage === 'string' && !newImage.startsWith('http') && userData?.uid;
      if (shouldUploadImage) {
        // start background upload without blocking
        (async () => {
          try {
            console.log('Background upload mulai...');
            const response = await fetch(newImage as string);
            const blob = await response.blob();
            const filename = `profileImages/${userData.uid}/${Date.now()}.jpg`;
            const imgRef = storageRef(storage, filename);
            await uploadBytes(imgRef, blob);
            const downloadURL = await getDownloadURL(imgRef);

            // update Firestore with final url
            try {
              await updateUserDoc(userData.uid, { profileImage: downloadURL });
            } catch (e) {
              console.warn('Gagal update profileImage di Firestore:', e);
            }

            // update AsyncStorage and local state
            try {
              const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
              if (stored) {
                const authData = JSON.parse(stored);
                authData.user = { ...(authData.user || {}), profileImage: downloadURL };
                await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
                setUserData((prev: any) => ({ ...prev, profileImage: downloadURL }));
                if (onUpdateUserData) onUpdateUserData({ ...(authData.user || {}), profileImage: downloadURL });
              }
            } catch (e) {
              console.warn('Gagal update AsyncStorage dengan image URL:', e);
            }
          } catch (uploadErr) {
            console.error('Background upload error:', uploadErr);
          }
        })();

        Alert.alert('Sukses', 'Profil diperbarui. Foto sedang diunggah di latar belakang.');
      } else {
        Alert.alert('Sukses', 'Profil berhasil diperbarui dan disimpan');
      }

      if (onUpdateUserData) onUpdateUserData(updatedData);
      setIsSaving(false);
      return true;
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Gagal menyimpan perubahan profil');
      setIsSaving(false);
      return false;
    }
  };

  // Fungsi untuk menghapus foto profil (dipanggil dari UI)
  const removeProfileImage = () => {
    Alert.alert(
      'Hapus Foto Profil',
      'Apakah Anda yakin ingin menghapus foto profil?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: async () => { await handleSaveProfile({ profileImage: null }); } }
      ]
    );
  };

  // Handle save from EditProfileModal
  const handleSaveFromModal = async (data: any) => {
    try {
      await handleSaveProfile(data);
      setEditModalVisible(false);
    } catch (e) {
      // error already handled inside handleSaveProfile
    }
  };

    return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header Profile dengan Gradient Effect */}
        <View style={styles.header}>
          <View style={styles.profileSection}>
            {/* Profile Image dengan Edit Overlay */}
            <View style={styles.profileImageContainer}>
              <TouchableOpacity 
                style={styles.profileImageWrapper}
                onPress={showImagePickerOptions}
                disabled={isSaving}
              >
                {userData.profileImage ? (
                  <Image source={{ uri: userData.profileImage }} style={styles.profileImage} />
                ) : (
                  <View style={styles.profilePlaceholder}>
                    <Ionicons name="person" size={40} color="#FFFFFF" />
                  </View>
                )}
                <View style={styles.editImageOverlay}>
                  <Ionicons name="camera" size={20} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
              <View style={styles.onlineBadge} />
            </View>

            {/* User Info */}
            <Text style={styles.userName}>{userData.name}</Text>
            <Text style={styles.userNim}>NIM: {userData.nim}</Text>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={[styles.editButton, isSaving && styles.buttonDisabled]}
                onPress={() => setEditModalVisible(true)}
                disabled={isSaving}
              >
                {isSaving ? (
                  <Ionicons name="refresh" size={18} color="#7C3AED" />
                ) : (
                  <Ionicons name="create" size={18} color="#7C3AED" />
                )}
                <Text style={styles.editButtonText}>
                  {isSaving ? 'Menyimpan...' : 'Edit Profil'}
                </Text>
              </TouchableOpacity>

              {userData.profileImage && (
                <TouchableOpacity 
                  style={[styles.removePhotoButton, isSaving && styles.buttonDisabled]}
                  onPress={removeProfileImage}
                  disabled={isSaving}
                >
                  <Ionicons name="trash" size={16} color="#EF4444" />
                  <Text style={styles.removePhotoText}>Hapus Foto</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Saving Indicator */}
            {isSaving && (
              <View style={styles.savingIndicator}>
                <Ionicons name="cloud-upload" size={16} color="#64748B" />
                <Text style={styles.savingText}>Menyimpan perubahan...</Text>
              </View>
            )}
          </View>
        </View>

        {/* Profile Info Cards */}
        <View style={styles.infoSection}>
          {/* Personal Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="person-circle" size={24} color="#7C3AED" />
              <Text style={styles.cardTitle}>Informasi Pribadi</Text>
            </View>
            
            <View style={styles.infoList}>
              <View style={styles.infoItem}>
                <View style={styles.infoIconContainer}>
                  <Ionicons name="mail" size={18} color="#64748B" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Email</Text>
                  <Text style={styles.infoValue}>{userData.email}</Text>
                </View>
              </View>
              
              <View style={styles.infoItem}>
                <View style={styles.infoIconContainer}>
                  <Ionicons name="id-card" size={18} color="#64748B" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>NIM</Text>
                  <Text style={styles.infoValue}>{userData.nim}</Text>
                </View>
              </View>
              
              <View style={styles.infoItem}>
                <View style={styles.infoIconContainer}>
                  <Ionicons name="call" size={18} color="#64748B" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Nomor Telepon</Text>
                  <Text style={styles.infoValue}>{userData.phone || 'Belum diatur'}</Text>
                </View>
              </View>

              <View style={styles.infoItem}>
                <View style={styles.infoIconContainer}>
                  <Ionicons name="image" size={18} color="#64748B" />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Foto Profil</Text>
                  <Text style={styles.infoValue}>
                    {userData.profileImage ? 'Tersimpan' : 'Belum diatur'}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Academic Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="school" size={24} color="#7C3AED" />
              <Text style={styles.cardTitle}>Informasi Akademik</Text>
            </View>
            
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: '#F0F9FF' }]}>
                  <Ionicons name="book" size={20} color="#0EA5E9" />
                </View>
                <View style={styles.statContent}>
                  <Text style={styles.statValue}>5</Text>
                  <Text style={styles.statLabel}>Semester</Text>
                </View>
              </View>
              
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: '#F0FDF4' }]}>
                  <Ionicons name="trophy" size={20} color="#22C55E" />
                </View>
                <View style={styles.statContent}>
                  <Text style={styles.statValue}>3.68</Text>
                  <Text style={styles.statLabel}>IPK</Text>
                </View>
              </View>
              
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: '#FEF7CD' }]}>
                  <Ionicons name="time" size={20} color="#EAB308" />
                </View>
                <View style={styles.statContent}>
                  <Text style={styles.statValue}>Aktif</Text>
                  <Text style={styles.statLabel}>Status</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Quick Actions Card */}
          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="flash" size={24} color="#7C3AED" />
              <Text style={styles.cardTitle}>Aksi Cepat</Text>
            </View>
            
            <View style={styles.actionsGrid}>
              <TouchableOpacity style={styles.actionButton}>
                <View style={[styles.actionIcon, { backgroundColor: '#F0F9FF' }]}>
                  <Ionicons name="download" size={20} color="#0EA5E9" />
                </View>
                <Text style={styles.actionText}>Export Data</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.actionButton}>
                <View style={[styles.actionIcon, { backgroundColor: '#F0FDF4' }]}>
                  <Ionicons name="shield-checkmark" size={20} color="#22C55E" />
                </View>
                <Text style={styles.actionText}>Keamanan</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.actionButton}>
                <View style={[styles.actionIcon, { backgroundColor: '#FEF7CD' }]}>
                  <Ionicons name="notifications" size={20} color="#EAB308" />
                </View>
                <Text style={styles.actionText}>Notifikasi</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.actionButton}>
                <View style={[styles.actionIcon, { backgroundColor: '#FEF2F2' }]}>
                  <Ionicons name="help-circle" size={20} color="#EF4444" />
                </View>
                <Text style={styles.actionText}>Bantuan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Modal Edit Profile */}
      <EditProfileModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        userData={userData}
        onSave={handleSaveFromModal}
        isSaving={isSaving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    flex: 1,
  },
  // Header Section
  header: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  profileSection: {
    alignItems: 'center',
  },
  profileImageContainer: {
    marginBottom: 20,
    position: 'relative',
  },
  profileImageWrapper: {
    position: 'relative',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  profilePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  editImageOverlay: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    borderWidth: 3,
    borderColor: '#7C3AED',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 4,
    textAlign: 'center',
  },
  userNim: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    marginBottom: 16,
    fontWeight: '600',
  },
  actionButtons: {
    alignItems: 'center',
    gap: 12,
  },
  editButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  editButtonText: {
    color: '#7C3AED',
    fontSize: 16,
    fontWeight: '700',
  },
  removePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  removePhotoText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '600',
  },
  savingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  savingText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '500',
  },
  // Info Section
  infoSection: {
    padding: 24,
    gap: 20,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },
  // Info List
  infoList: {
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '600',
  },
  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statContent: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  // Actions Grid
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
  },
});