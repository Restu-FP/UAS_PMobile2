import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface BiodataCardProps {
  nama: string;
  nim: string;
  prodi: string;
  alamat: string;
  foto?: any;
  onEditPhoto?: () => void;
  onEditBiodata?: () => void;
  isSaving?: boolean;
}

export default function BiodataCard({
  nama,
  nim,
  prodi,
  alamat,
  foto,
  onEditPhoto,
  onEditBiodata,
  isSaving = false,
}: BiodataCardProps) {
  return (
    <View style={styles.container}>
      {/* Header Background */}
      <View style={styles.headerBackground} />

      {/* Card Container */}
      <View style={styles.cardContent}>
        {/* Foto Profil dengan Edit Button */}
        <View style={styles.photoContainer}>
          <TouchableOpacity
            style={styles.photoWrapper}
            onPress={onEditPhoto}
            disabled={isSaving}
            activeOpacity={0.8}
          >
            {foto && foto.uri ? (
              <Image 
                source={{ uri: foto.uri }}
                style={styles.photo}
                onError={(error) => console.log('Image loading error:', error)}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="person" size={48} color="#3B82F6" />
              </View>
            )}
            {onEditPhoto && (
              <View style={styles.editPhotoOverlay}>
                <Ionicons name="camera" size={20} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Biodata Content */}
        <View style={styles.biodataSection}>
          <Text style={styles.nama}>{nama}</Text>
          <Text style={styles.nim}>{nim}</Text>

          <View style={styles.divider} />

          <View style={styles.infoContainer}>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Program Studi</Text>
              <Text style={styles.value}>{prodi}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Alamat</Text>
              <Text style={styles.value}>{alamat}</Text>
            </View>
          </View>

          {/* Edit Button */}
          {onEditBiodata && (
            <TouchableOpacity
              style={[styles.editButton, isSaving && styles.buttonDisabled]}
              onPress={onEditBiodata}
              disabled={isSaving}
            >
              <Ionicons name="create" size={16} color="#FFFFFF" />
              <Text style={styles.editButtonText}>Edit Biodata</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 12,
  },
  headerBackground: {
    height: 80,
    backgroundColor: '#3B82F6',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  cardContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 24,
    marginTop: -40,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  photoWrapper: {
    position: 'relative',
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#3B82F6',
    backgroundColor: '#F0F9FF',
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#3B82F6',
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editPhotoOverlay: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  biodataSection: {
    alignItems: 'center',
  },
  nama: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  nim: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3B82F6',
    marginBottom: 12,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  infoContainer: {
    width: '100%',
    marginBottom: 16,
  },
  infoRow: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    lineHeight: 20,
  },
  editButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
