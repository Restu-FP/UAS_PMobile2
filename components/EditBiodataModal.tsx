import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface EditBiodataModalProps {
  visible: boolean;
  onClose: () => void;
  biodataData: any;
  onSave: (data: any) => void;
  isSaving?: boolean;
}

export default function EditBiodataModal({
  visible,
  onClose,
  biodataData,
  onSave,
  isSaving = false,
}: EditBiodataModalProps) {
  const [formData, setFormData] = useState({
    nama: biodataData?.nama || '',
    nim: biodataData?.nim || '',
    prodi: biodataData?.prodi || '',
    alamat: biodataData?.alamat || '',
    tempat_lahir: biodataData?.tempat_lahir || '',
    tanggal_lahir: biodataData?.tanggal_lahir || '',
    jenis_kelamin: biodataData?.jenis_kelamin || '',
    no_telepon: biodataData?.no_telepon || '',
    email: biodataData?.email || '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    // Validasi input penting
    if (!formData.nama.trim()) {
      Alert.alert('Error', 'Nama tidak boleh kosong');
      return;
    }
    if (!formData.nim.trim()) {
      Alert.alert('Error', 'NIM tidak boleh kosong');
      return;
    }

    onSave(formData);
  };

  const handleClose = () => {
    // Reset form data ke kondisi awal
    setFormData({
      nama: biodataData?.nama || '',
      nim: biodataData?.nim || '',
      prodi: biodataData?.prodi || '',
      alamat: biodataData?.alamat || '',
      tempat_lahir: biodataData?.tempat_lahir || '',
      tanggal_lahir: biodataData?.tanggal_lahir || '',
      jenis_kelamin: biodataData?.jenis_kelamin || '',
      no_telepon: biodataData?.no_telepon || '',
      email: biodataData?.email || '',
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <View style={styles.modalContent}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Biodata</Text>
            <TouchableOpacity
              onPress={handleClose}
              disabled={isSaving}
            >
              <Ionicons name="close" size={28} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Form Content */}
          <ScrollView
            style={styles.formContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Section Identitas */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Identitas Diri</Text>

              {/* Nama */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Nama Lengkap</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan nama lengkap"
                  placeholderTextColor="#A0AEC0"
                  value={formData.nama}
                  onChangeText={(value) => handleInputChange('nama', value)}
                  editable={!isSaving}
                />
              </View>

              {/* NIM */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>NIM</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan NIM"
                  placeholderTextColor="#A0AEC0"
                  value={formData.nim}
                  onChangeText={(value) => handleInputChange('nim', value)}
                  editable={!isSaving}
                />
              </View>

              {/* Program Studi */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Program Studi</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan program studi"
                  placeholderTextColor="#A0AEC0"
                  value={formData.prodi}
                  onChangeText={(value) => handleInputChange('prodi', value)}
                  editable={!isSaving}
                />
              </View>

              {/* Alamat */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Alamat</Text>
                <TextInput
                  style={[styles.input, styles.textAreaInput]}
                  placeholder="Masukkan alamat lengkap"
                  placeholderTextColor="#A0AEC0"
                  value={formData.alamat}
                  onChangeText={(value) => handleInputChange('alamat', value)}
                  multiline
                  numberOfLines={3}
                  editable={!isSaving}
                />
              </View>
            </View>

            {/* Section Data Pribadi */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Data Pribadi</Text>

              {/* Tempat Lahir */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Tempat Lahir</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan tempat lahir"
                  placeholderTextColor="#A0AEC0"
                  value={formData.tempat_lahir}
                  onChangeText={(value) => handleInputChange('tempat_lahir', value)}
                  editable={!isSaving}
                />
              </View>

              {/* Tanggal Lahir */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Tanggal Lahir (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="2003-05-15"
                  placeholderTextColor="#A0AEC0"
                  value={formData.tanggal_lahir}
                  onChangeText={(value) => handleInputChange('tanggal_lahir', value)}
                  editable={!isSaving}
                />
              </View>

              {/* Jenis Kelamin */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Jenis Kelamin</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan jenis kelamin"
                  placeholderTextColor="#A0AEC0"
                  value={formData.jenis_kelamin}
                  onChangeText={(value) => handleInputChange('jenis_kelamin', value)}
                  editable={!isSaving}
                />
              </View>
            </View>

            {/* Section Kontak */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Kontak</Text>

              {/* Nomor Telepon */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Nomor Telepon</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan nomor telepon"
                  placeholderTextColor="#A0AEC0"
                  value={formData.no_telepon}
                  onChangeText={(value) => handleInputChange('no_telepon', value)}
                  keyboardType="phone-pad"
                  editable={!isSaving}
                />
              </View>

              {/* Email */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan email"
                  placeholderTextColor="#A0AEC0"
                  value={formData.email}
                  onChangeText={(value) => handleInputChange('email', value)}
                  keyboardType="email-address"
                  editable={!isSaving}
                />
              </View>
            </View>
          </ScrollView>

          {/* Modal Footer - Action Buttons */}
          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={[styles.cancelButton, isSaving && styles.buttonDisabled]}
              onPress={handleClose}
              disabled={isSaving}
            >
              <Text style={styles.cancelButtonText}>Batal</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveButton, isSaving && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Ionicons name="cloud-upload" size={18} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Menyimpan...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Simpan</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  formContent: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3B82F6',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1E293B',
    fontFamily: 'System',
  },
  textAreaInput: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748B',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
