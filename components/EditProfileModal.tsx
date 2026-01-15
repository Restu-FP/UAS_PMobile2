import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  userData: any;
  onSave: (data: any) => void;
  isSaving?: boolean;
}

export default function EditProfileModal({ visible, onClose, userData, onSave, isSaving }: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    name: userData?.name || '',
    email: userData?.email || '',
    nim: userData?.nim || '',
    phone: userData?.phone || '',
    prodi: userData?.prodi || 'Sistem Informasi',
    alamat: userData?.alamat || '',
    profileImage: userData?.profileImage || null
  });

  // Update formData when userData changes
  useEffect(() => {
    setFormData({
      name: userData?.name || '',
      email: userData?.email || '',
      nim: userData?.nim || '',
      phone: userData?.phone || '',
      prodi: userData?.prodi || 'Sistem Informasi',
      alamat: userData?.alamat || '',
      profileImage: userData?.profileImage || null
    });
  }, [userData]);
  
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const saving = loading || Boolean(isSaving);

  const pickImage = async () => {
    try {
      setImageLoading(true);
      
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Izin Diperlukan', 'Maaf, kami membutuhkan akses galeri untuk mengubah foto profil!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        setFormData({...formData, profileImage: result.assets[0].uri});
        // Tampilkan konfirmasi bahwa foto telah dipilih
        Alert.alert(
          'Foto Dipilih',
          'Foto profil berhasil dipilih. Jangan lupa tekan tombol "Simpan Perubahan" untuk menyimpannya.',
          [{ text: 'Mengerti' }]
        );
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Gagal memilih foto');
    } finally {
      setImageLoading(false);
    }
  };

  const removeImage = () => {
    Alert.alert(
      'Hapus Foto Profil',
      'Apakah Anda yakin ingin menghapus foto profil?',
      [
        {
          text: 'Batal',
          style: 'cancel'
        },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            setFormData({...formData, profileImage: null});
          }
        }
      ]
    );
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Nama tidak boleh kosong');
      return;
    }

    // Validasi nomor telepon (opsional)
    const phoneRegex = /^\+?[\d\-\s]+$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      Alert.alert('Error', 'Format nomor telepon tidak valid');
      return;
    }

    setLoading(true);
    try {
      // Kirim field yang boleh diubah: name, phone, prodi, alamat, profileImage
      const payload = {
        name: formData.name,
        phone: formData.phone,
        prodi: formData.prodi,
        alamat: formData.alamat,
        profileImage: formData.profileImage
      };

      console.log('Menyimpan data profil (payload):', payload);
      await onSave(payload);
      Alert.alert('Sukses', 'Profil berhasil diperbarui');
      onClose();
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Gagal menyimpan profil');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const hasChanges = () => {
    return (
      formData.name !== userData?.name ||
      formData.phone !== userData?.phone ||
      formData.prodi !== userData?.prodi ||
      formData.alamat !== userData?.alamat ||
      formData.profileImage !== userData?.profileImage
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#64748B" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Edit Profil</Text>
          <View style={styles.headerSpacer} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.modalContentScroll}
            keyboardShouldPersistTaps="handled"
          >
            {/* Photo Section */}
            <View style={styles.photoSection}>
            <View style={styles.photoContainer}>
              <TouchableOpacity onPress={pickImage} disabled={imageLoading}>
                <View style={styles.profileImageContainer}>
                  {formData.profileImage ? (
                    <Image source={{ uri: formData.profileImage }} style={styles.profileImage} />
                  ) : (
                    <View style={styles.profilePlaceholder}>
                      <Ionicons name="person" size={40} color="#FFFFFF" />
                    </View>
                  )}
                  
                  {imageLoading ? (
                    <View style={styles.editPhotoBadge}>
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    </View>
                  ) : (
                    <View style={styles.editPhotoBadge}>
                      <Ionicons name="camera" size={16} color="#FFFFFF" />
                    </View>
                  )}
                </View>
              </TouchableOpacity>

              {/* Remove Photo Button (hanya muncul jika ada foto) */}
              {formData.profileImage && (
                <TouchableOpacity 
                  style={styles.removePhotoButton}
                  onPress={removeImage}
                >
                  <Ionicons name="trash" size={16} color="#EF4444" />
                  <Text style={styles.removePhotoText}>Hapus</Text>
                </TouchableOpacity>
              )}
            </View>
            
            <Text style={styles.photoLabel}>
              {imageLoading ? 'Memuat foto...' : 'Tap foto untuk mengubah'}
            </Text>
            
            {/* Photo Change Indicator */}
            {formData.profileImage !== userData?.profileImage && (
              <View style={styles.changeIndicator}>
                <Ionicons name="information-circle" size={14} color="#7C3AED" />
                <Text style={styles.changeIndicatorText}>
                  Foto telah diubah. Tekan simpan untuk menyimpan.
                </Text>
              </View>
            )}
          </View>

          {/* Form Section */}
          <View style={styles.formSection}>
            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="person" size={16} color="#64748B" />
                <Text style={styles.label}>Nama Lengkap</Text>
              </View>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({...formData, name: text})}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor="#94A3B8"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="mail" size={16} color="#64748B" />
                <Text style={styles.label}>Email</Text>
              </View>
              <View style={styles.disabledField}>
                <TextInput
                  style={[styles.input, styles.disabledInput]}
                  value={formData.email}
                  placeholder="Masukkan email"
                  editable={false}
                  selectTextOnFocus={false}
                />
                <Ionicons name="lock-closed" size={16} color="#94A3B8" style={styles.lockIcon} />
              </View>
              <Text style={styles.fieldNote}>Email tidak dapat diubah</Text>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="id-card" size={16} color="#64748B" />
                <Text style={styles.label}>NIM</Text>
              </View>
              <View style={styles.disabledField}>
                <TextInput
                  style={[styles.input, styles.disabledInput]}
                  value={formData.nim}
                  placeholder="Masukkan NIM"
                  editable={false}
                  selectTextOnFocus={false}
                />
                <Ionicons name="lock-closed" size={16} color="#94A3B8" style={styles.lockIcon} />
              </View>
              <Text style={styles.fieldNote}>NIM tidak dapat diubah</Text>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="call" size={16} color="#64748B" />
                <Text style={styles.label}>Nomor Telepon</Text>
              </View>
              <TextInput
                style={styles.input}
                value={formData.phone}
                onChangeText={(text) => setFormData({...formData, phone: text})}
                placeholder="Contoh: +6281234567890"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="book" size={16} color="#64748B" />
                <Text style={styles.label}>Program Studi</Text>
              </View>
              <TextInput
                style={styles.input}
                value={formData.prodi}
                onChangeText={(text) => setFormData({...formData, prodi: text})}
                placeholder="Contoh: Sistem Informasi"
                placeholderTextColor="#94A3B8"
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelContainer}>
                <Ionicons name="location" size={16} color="#64748B" />
                <Text style={styles.label}>Alamat</Text>
              </View>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.alamat}
                onChangeText={(text) => setFormData({...formData, alamat: text})}
                placeholder="Masukkan alamat lengkap"
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          {/* Changes Indicator */}
          {hasChanges() && (
            <View style={styles.changesBanner}>
              <Ionicons name="pencil" size={16} color="#7C3AED" />
              <Text style={styles.changesText}>Ada perubahan yang belum disimpan</Text>
            </View>
          )}

          </ScrollView>

          {/* Fixed footer with action buttons so it's always reachable */}
          <View style={styles.modalFooter}>
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={onClose}
                disabled={saving}
              >
                <Ionicons name="close-circle" size={20} color="#64748B" />
                <Text style={styles.cancelButtonText}>Batal</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.saveButton,
                  (!hasChanges() || saving) && styles.saveButtonDisabled
                ]}
                onPress={handleSave}
                disabled={!hasChanges() || saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>Simpan Perubahan</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
  },
  closeButton: {
    padding: 4,
  },
  headerSpacer: {
    width: 32,
  },
  modalContent: {
    flex: 1,
    padding: 24,
  },
  modalContentScroll: {
    padding: 24,
    flexGrow: 1,
    justifyContent: 'flex-start',
  },
  modalFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  // Photo Section
  photoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  photoContainer: {
    alignItems: 'center',
    gap: 12,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#F1F5F9',
  },
  profilePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#F1F5F9',
  },
  editPhotoBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: '#7C3AED',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  removePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  removePhotoText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },
  photoLabel: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 8,
  },
  changeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    backgroundColor: '#F5F3FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EDE9FE',
  },
  changeIndicatorText: {
    fontSize: 12,
    color: '#7C3AED',
    fontWeight: '500',
  },
  // Form Section
  formSection: {
    gap: 20,
    marginBottom: 24,
  },
  inputGroup: {
    gap: 8,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#F8FAFC',
    color: '#1E293B',
    fontWeight: '500',
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  disabledField: {
    position: 'relative',
  },
  disabledInput: {
    backgroundColor: '#F1F5F9',
    color: '#64748B',
    borderColor: '#F1F5F9',
  },
  lockIcon: {
    position: 'absolute',
    right: 16,
    top: 16,
  },
  fieldNote: {
    fontSize: 12,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  // Changes Banner
  changesBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EDE9FE',
    marginBottom: 20,
  },
  changesText: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '600',
  },
  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 'auto',
    paddingBottom: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FFFFFF',
  },
  cancelButtonText: {
    color: '#64748B',
    fontSize: 16,
    fontWeight: '700',
  },
  saveButton: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    backgroundColor: '#CBD5E1',
    shadowColor: 'transparent',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});