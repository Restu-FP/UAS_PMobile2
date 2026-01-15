import { auth } from '@/firebase/config';
import { getUserDoc, updateUserDoc } from '@/services/userService';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';

// Data default untuk pertama kali
const DEFAULT_MATA_KULIAH = [
  { kode: 'TIF301', nama: 'Pemrograman Mobile', sks: 3, nilaiAngka: 4.0, nilaiHuruf: 'A' },
  { kode: 'TIF302', nama: 'Basis Data Lanjut', sks: 3, nilaiAngka: 3.7, nilaiHuruf: 'A-' },
  { kode: 'TIF303', nama: 'Jaringan Komputer', sks: 3, nilaiAngka: 3.3, nilaiHuruf: 'B+' },
  { kode: 'TIF304', nama: 'Algoritma Lanjut', sks: 3, nilaiAngka: 4.0, nilaiHuruf: 'A' },
  { kode: 'TIF305', nama: 'Sistem Operasi', sks: 3, nilaiAngka: 3.3, nilaiHuruf: 'B+' },
];

// Key untuk AsyncStorage
const STORAGE_KEY = 'KHS_DATA';

// Fungsi menghitung IP
const hitungIP = (mataKuliah: any[]) => {
  if (mataKuliah.length === 0) return 0;
  const totalSKS = mataKuliah.reduce((sum, mk) => sum + mk.sks, 0);
  const totalNilai = mataKuliah.reduce((sum, mk) => sum + (mk.nilaiAngka * mk.sks), 0);
  return totalNilai / totalSKS;
};

// Fungsi menentukan styling berdasarkan IP
const getIPStyle = (ip: number) => {
  if (ip >= 3.5) {
    return {
      background: '#10B981',
      color: '#FFFFFF',
      title: 'PRESTASI CEMERLANG',
      message: 'Selamat! Pencapaian akademik Anda luar biasa!',
      subMessage: 'Pertahankan konsistensi dan terus berkarya!',
      status: 'Cumlaude',
      icon: 'trophy' as const
    };
  } else if (ip >= 3.0) {
    return {
      background: '#7C3AED', 
      color: '#FFFFFF',
      title: 'SANGAT MEMUASKAN',
      message: 'IP Anda menunjukkan performa akademik yang sangat baik!',
      subMessage: 'Tingkatkan lagi untuk mencapai prestasi tertinggi!',
      status: 'Sangat Baik',
      icon: 'star' as const
    };
  } else if (ip >= 2.5) {
    return {
      background: '#F59E0B',
      color: '#FFFFFF',
      title: 'MEMUASKAN',
      message: 'IP Anda berada pada level yang memuaskan!',
      subMessage: 'Terus tingkatkan semangat belajar dan konsistensi!',
      status: 'Baik',
      icon: 'trending-up' as const
    };
  } else {
    return {
      background: '#EF4444',
      color: '#FFFFFF',
      title: 'PERLU PENINGKATAN',
      message: 'Masih ada ruang untuk peningkatan!',
      subMessage: 'Tingkatkan fokus dan strategi belajar Anda!',
      status: 'Perlu Usaha',
      icon: 'alert-circle' as const
    };
  }
};

// Fungsi menentukan warna untuk nilai
const getNilaiColor = (nilaiAngka: number) => {
  if (nilaiAngka >= 3.5) return '#10B981';
  if (nilaiAngka >= 3.0) return '#7C3AED';
  if (nilaiAngka >= 2.5) return '#F59E0B';
  return '#EF4444';
};

// Fungsi untuk mendapatkan icon berdasarkan nilai
const getNilaiIcon = (nilaiAngka: number) => {
  if (nilaiAngka >= 3.5) return 'trophy' as const;
  if (nilaiAngka >= 3.0) return 'star' as const;
  if (nilaiAngka >= 2.5) return 'checkmark-circle' as const;
  return 'school' as const;
};

export default function KHSScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isNarrow = width < 700;
  const [mataKuliah, setMataKuliah] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMkName, setNewMkName] = useState('');
  const [newMkSks, setNewMkSks] = useState('3');
  const [newMkKode, setNewMkKode] = useState('');

  // Load data dari AsyncStorage saat component mount
  useEffect(() => {
    loadDataFromStorage();
  }, []);

  const loadDataFromStorage = async () => {
    try {
      setLoading(true);
      const uid = auth.currentUser?.uid;
      if (uid) {
        try {
          const userDoc = await getUserDoc(uid);
          if (userDoc && userDoc.khs) {
            setMataKuliah(userDoc.khs);
            setLoading(false);
            return;
          }
        } catch (e) {
          console.warn('Failed to load KHS from Firestore, falling back to local storage', e);
        }
      }

      const storedData = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        setMataKuliah(parsedData);

        if (uid) {
          try {
            await updateUserDoc(uid, { khs: parsedData });
          } catch (e) {
            console.warn('Failed to persist local KHS to Firestore:', e);
          }
        }
      } else {
        setMataKuliah(DEFAULT_MATA_KULIAH);
        if (uid) {
          try {
            await updateUserDoc(uid, { khs: DEFAULT_MATA_KULIAH });
          } catch (e) {
            console.warn('Failed to persist default KHS to Firestore:', e);
          }
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Gagal memuat data dari penyimpanan');
      setMataKuliah(DEFAULT_MATA_KULIAH);
    } finally {
      setLoading(false);
    }
  };

  // Save data ke AsyncStorage
  const saveDataToStorage = async (newData: any[]) => {
    try {
      setSaving(true);
      const jsonData = JSON.stringify(newData);
      await AsyncStorage.setItem(STORAGE_KEY, jsonData);

      const uid = auth.currentUser?.uid;
      if (uid) {
        try {
          await updateUserDoc(uid, { khs: newData });
        } catch (e) {
          console.warn('Failed to save KHS to Firestore:', e);
        }
      }

      return true;
    } catch (error) {
      console.error('Error saving data:', error);
      Alert.alert('Error', 'Gagal menyimpan data');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Show form to add mata kuliah
  const tambahMataKuliah = async () => {
    setNewMkName('');
    setNewMkSks('3');
    setNewMkKode('');
    setShowAddModal(true);
  };

  const confirmAddMataKuliah = async () => {
    const name = newMkName.trim();
    if (!name) {
      Alert.alert('Perhatian', 'Nama mata kuliah tidak boleh kosong');
      return;
    }

    const sksNum = parseInt(newMkSks, 10) || 3;
    const kode = newMkKode.trim() || `TIF${300 + mataKuliah.length + 1}`;

    const nilaiAngka = 3.0;
    let nilaiHuruf = 'B';
    if (nilaiAngka >= 3.5) nilaiHuruf = 'A';
    else if (nilaiAngka >= 3.0) nilaiHuruf = 'B+';

    const newMk = { kode, nama: name, sks: sksNum, nilaiAngka, nilaiHuruf };
    const newData = [...mataKuliah, newMk];
    setMataKuliah(newData);
    setShowAddModal(false);

    const success = await saveDataToStorage(newData);
    if (success) {
      Alert.alert('Berhasil', 'Mata kuliah baru ditambahkan!');
    }
  };

  // Update nilai mata kuliah
  const updateNilai = async (index: number, newNilaiAngka: number) => {
    const newMataKuliah = [...mataKuliah];
    const mk = newMataKuliah[index];
    
    mk.nilaiAngka = newNilaiAngka;
    
    if (newNilaiAngka >= 3.5) mk.nilaiHuruf = 'A';
    else if (newNilaiAngka >= 3.0) mk.nilaiHuruf = 'B+';
    else if (newNilaiAngka >= 2.5) mk.nilaiHuruf = 'B';
    else if (newNilaiAngka >= 2.0) mk.nilaiHuruf = 'C+';
    else mk.nilaiHuruf = 'C';

    setMataKuliah(newMataKuliah);
    await saveDataToStorage(newMataKuliah);
  };

  // Hapus mata kuliah
  const hapusMataKuliah = async (kode: string) => {
    const idx = mataKuliah.findIndex(m => m.kode === kode);
    if (idx === -1) return;
    
    const confirmed = await confirmAction('Hapus Mata Kuliah', `Yakin ingin menghapus ${mataKuliah[idx].nama}?`);
    if (!confirmed) return;

    const newData = mataKuliah.filter(m => m.kode !== kode);
    setMataKuliah(newData);

    const success = await saveDataToStorage(newData);
    if (success) {
      Alert.alert('Berhasil', 'Mata kuliah dihapus!');
    }
  };

  // Reset ke data default
  const resetToDefault = async () => {
    const confirmed = await confirmAction('Reset Data', 'Yakin ingin mengembalikan data ke default?');
    if (!confirmed) return;

    setMataKuliah(DEFAULT_MATA_KULIAH);
    const success = await saveDataToStorage(DEFAULT_MATA_KULIAH);
    if (success) {
      Alert.alert('Berhasil', 'Data direset ke default!');
    }
  };

  // Platform-aware confirmation helper
  const confirmAction = (title: string, message: string) => {
    return new Promise<boolean>((resolve) => {
      if (Platform.OS === 'web') {
        // eslint-disable-next-line no-alert
        const ok = window.confirm(`${title}\n\n${message}`);
        resolve(!!ok);
      } else {
        Alert.alert(
          title,
          message,
          [
            { text: 'Batal', style: 'cancel', onPress: () => resolve(false) },
            { text: 'OK', onPress: () => resolve(true) }
          ],
          { cancelable: true }
        );
      }
    });
  };

  // Hitung statistik
  const ip = hitungIP(mataKuliah);
  const ipStyle = getIPStyle(ip);
  const totalSKS = mataKuliah.reduce((sum, mk) => sum + mk.sks, 0);
  const totalMataKuliah = mataKuliah.length;

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7C3AED" />
          <Text style={styles.loadingText}>Memuat data KHS...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.webInner}>

          {/* Header Section */}
          <View style={styles.headerSection}>
            <View style={styles.headerContent}>
              <View style={styles.headerTitleContainer}>
                <Ionicons name="document-text" size={32} color="#1E293B" />
                <View>
                  <Text style={styles.headerTitle}>Kartu Hasil Studi</Text>
                  <Text style={styles.headerSubtitle}>
                    Semester 5 • {totalMataKuliah} Mata Kuliah • {totalSKS} SKS
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* IP Summary Section */}
          <View style={styles.ipSection}>
            <View style={[styles.ipCard, { backgroundColor: ipStyle.background }]}>
              <View style={[styles.ipHeader, isNarrow && styles.ipHeaderNarrow]}>
                <View style={styles.ipTitleContainer}>
                  <View style={styles.ipIconContainer}>
                    <Ionicons name={ipStyle.icon} size={24} color="#FFFFFF" />
                  </View>
                  <View>
                    <Text style={styles.ipStatus}>{ipStyle.status}</Text>
                    <Text style={styles.ipTitle}>{ipStyle.title}</Text>
                  </View>
                </View>
                <View style={[styles.ipValueContainer, isNarrow && styles.ipValueContainerNarrow]}>
                  <Text style={styles.ipLabel}>INDEKS PRESTASI</Text>
                  <Text style={styles.ipValue}>{ip.toFixed(2)}</Text>
                </View>
              </View>

              <View style={styles.ipMessageContainer}>
                <Text style={styles.ipMessage}>{ipStyle.message}</Text>
                <Text style={styles.ipSubMessage}>{ipStyle.subMessage}</Text>
              </View>

              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Ionicons name="library" size={20} color="rgba(255,255,255,0.9)" />
                  <View>
                    <Text style={styles.statValue}>{totalMataKuliah}</Text>
                    <Text style={styles.statLabel}>MATA KULIAH</Text>
                  </View>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="book" size={20} color="rgba(255,255,255,0.9)" />
                  <View>
                    <Text style={styles.statValue}>{totalSKS}</Text>
                    <Text style={styles.statLabel}>TOTAL SKS</Text>
                  </View>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="school" size={20} color="rgba(255,255,255,0.9)" />
                  <View>
                    <Text style={styles.statValue}>5</Text>
                    <Text style={styles.statLabel}>SEMESTER</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Management Section */}
          <View style={styles.managementSection}>
            <View style={styles.managementCards}>
              <View style={styles.managementCard}>
                <View style={styles.managementHeader}>
                  <Ionicons name="cloud-upload" size={24} color="#1F2937" />
                  <Text style={styles.managementTitle}>Penyimpanan Data</Text>
                </View>
                <Text style={styles.managementDescription}>
                  Data tersimpan aman di perangkat • {mataKuliah.length} mata kuliah
                </Text>
                <View style={styles.managementActions}>
                  <TouchableOpacity 
                    style={styles.managementButton}
                    onPress={tambahMataKuliah}
                    disabled={saving}
                  >
                    <Ionicons name="add-circle" size={20} color="#FFFFFF" />
                    <Text style={styles.managementButtonText}>Tambah MK</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.managementButton, styles.secondaryButton]}
                    onPress={resetToDefault}
                    disabled={saving}
                  >
                    <Ionicons name="refresh" size={20} color="#FFFFFF" />
                    <Text style={styles.managementButtonText}>Reset Data</Text>
                  </TouchableOpacity>
                </View>
                {saving && (
                  <View style={styles.savingIndicator}>
                    <ActivityIndicator size="small" color="#7C3AED" />
                    <Text style={styles.savingText}>Menyimpan perubahan...</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Daftar Nilai Section */}
          <View style={styles.nilaiSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Ionicons name="list" size={24} color="#1F2937" />
                <View>
                  <Text style={styles.sectionTitle}>Daftar Nilai</Text>
                  <Text style={styles.sectionSubtitle}>
                    {mataKuliah.length} Mata Kuliah • Semester 5
                  </Text>
                </View>
              </View>
            </View>

            {mataKuliah.length === 0 ? (
              <View style={styles.emptyState}>
                <View style={styles.emptyIcon}>
                  <Ionicons name="document" size={40} color="#7C3AED" />
                </View>
                <Text style={styles.emptyTitle}>Belum Ada Data Mata Kuliah</Text>
                <Text style={styles.emptyDescription}>
                  Mulai dengan menambahkan mata kuliah pertama Anda untuk melihat kartu hasil studi
                </Text>
                <TouchableOpacity 
                  style={styles.emptyButton}
                  onPress={tambahMataKuliah}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.emptyButtonText}>Tambah Mata Kuliah Pertama</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.nilaiList}>
                {mataKuliah.map((mk, index) => (
                  <View key={mk.kode} style={styles.mkCard}>
                    <View style={styles.mkHeader}>
                      <View style={styles.mkInfo}>
                        <View style={styles.mkIconContainer}>
                          <Ionicons name={getNilaiIcon(mk.nilaiAngka)} size={20} color={getNilaiColor(mk.nilaiAngka)} />
                        </View>
                        <View style={styles.mkTextInfo}>
                          <Text style={styles.mkNama}>{mk.nama}</Text>
                          <Text style={styles.mkKode}>{mk.kode} • {mk.sks} SKS</Text>
                        </View>
                      </View>
                      <View style={styles.nilaiDisplay}>
                        <Text style={styles.nilaiAngka}>{mk.nilaiAngka.toFixed(1)}</Text>
                        <View 
                          style={[
                            styles.nilaiHurufContainer,
                            { backgroundColor: getNilaiColor(mk.nilaiAngka) }
                          ]}
                        >
                          <Ionicons name="school" size={12} color="#FFFFFF" />
                          <Text style={styles.nilaiHuruf}>{mk.nilaiHuruf}</Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.mkControls}>
                      <View style={styles.controlsHeader}>
                        <Ionicons name="options" size={16} color="#6B7280" />
                        <Text style={styles.controlsLabel}>Update Nilai:</Text>
                      </View>
                      <View style={styles.nilaiButtons}>
                        {[2.0, 2.5, 3.0, 3.5, 4.0].map((nilai) => (
                          <TouchableOpacity
                            key={nilai}
                            style={[
                              styles.nilaiButton,
                              mk.nilaiAngka === nilai && [
                                styles.nilaiButtonActive,
                                { backgroundColor: getNilaiColor(nilai) }
                              ]
                            ]}
                            onPress={() => updateNilai(index, nilai)}
                          >
                            <Text style={[
                              styles.nilaiButtonText,
                              mk.nilaiAngka === nilai && styles.nilaiButtonTextActive
                            ]}>
                              {nilai}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                      <TouchableOpacity 
                        style={styles.deleteButton}
                        onPress={() => hapusMataKuliah(mk.kode)}
                      >
                        <Ionicons name="trash" size={14} color="#DC2626" />
                        <Text style={styles.deleteButtonText}>Hapus</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Legend Section */}
          <View style={styles.legendSection}>
            <View style={styles.legendCard}>
              <View style={styles.legendHeader}>
                <Ionicons name="information-circle" size={24} color="#1F2937" />
                <Text style={styles.legendTitle}>Keterangan Nilai</Text>
              </View>
              <View style={styles.legendGrid}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#10B981' }]} />
                  <Ionicons name="trophy" size={16} color="#10B981" />
                  <Text style={styles.legendText}>A (3.5 - 4.0)</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#7C3AED' }]} />
                  <Ionicons name="star" size={16} color="#7C3AED" />
                  <Text style={styles.legendText}>B+ (3.0 - 3.4)</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#F59E0B' }]} />
                  <Ionicons name="checkmark-circle" size={16} color="#F59E0B" />
                  <Text style={styles.legendText}>B (2.5 - 2.9)</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#EF4444' }]} />
                  <Ionicons name="school" size={16} color="#EF4444" />
                  <Text style={styles.legendText}>C (0.0 - 2.4)</Text>
                </View>
              </View>
              <View style={styles.legendFooter}>
                <Ionicons name="cloud-done" size={16} color="#6B7280" />
                <Text style={styles.legendNote}>
                  Data tersimpan otomatis di perangkat Anda
                </Text>
              </View>
            </View>
          </View>

          {/* Add MK Modal */}
          <Modal
            visible={showAddModal}
            transparent
            animationType="fade"
            onRequestClose={() => setShowAddModal(false)}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.modalOverlay}
            >
              <View style={styles.modalCard}>
                <View style={styles.modalHeader}>
                  <Ionicons name="add-circle" size={24} color="#7C3AED" />
                  <Text style={styles.modalTitle}>Tambah Mata Kuliah</Text>
                </View>
                
                <View style={styles.inputGroup}>
                  <View style={styles.inputLabelContainer}>
                    <Ionicons name="book" size={16} color="#64748B" />
                    <Text style={styles.inputLabel}>Nama Mata Kuliah</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Masukkan nama mata kuliah"
                    value={newMkName}
                    onChangeText={setNewMkName}
                    returnKeyType="done"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <View style={styles.inputLabelContainer}>
                    <Ionicons name="code" size={16} color="#64748B" />
                    <Text style={styles.inputLabel}>Kode Mata Kuliah (opsional)</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Contoh: TIF301"
                    value={newMkKode}
                    onChangeText={setNewMkKode}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <View style={styles.inputLabelContainer}>
                    <Ionicons name="school" size={16} color="#64748B" />
                    <Text style={styles.inputLabel}>SKS</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Jumlah SKS (default 3)"
                    value={newMkSks}
                    onChangeText={setNewMkSks}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.modalButtonSecondary]} 
                    onPress={() => setShowAddModal(false)}
                  >
                    <Ionicons name="close" size={18} color="#64748B" />
                    <Text style={styles.modalButtonSecondaryText}>Batal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.modalButtonPrimary]} 
                    onPress={confirmAddMataKuliah}
                  >
                    <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    <Text style={styles.modalButtonPrimaryText}>Tambah</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </Modal>
        </View>
      </ScrollView>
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
  webInner: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  // Header Section
  headerSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerContent: {
    gap: 8,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  // IP Section
  ipSection: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    backgroundColor: '#FFFFFF',
  },
  ipCard: {
    borderRadius: 20,
    padding: 32,
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  ipHeader: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    justifyContent: 'space-between',
    alignItems: Platform.OS === 'web' ? 'center' : 'flex-start',
    marginBottom: 24,
  },
  ipHeaderNarrow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  ipTitleContainer: {
    flex: 1,
    marginBottom: Platform.OS === 'web' ? 0 : 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ipIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ipStatus: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: 0.8,
  },
  ipTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  ipValueContainer: {
    alignItems: Platform.OS === 'web' ? 'flex-end' : 'flex-start',
  },
  ipValueContainerNarrow: {
    alignItems: 'flex-start',
    marginTop: 16,
  },
  ipLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: 1,
  },
  ipValue: {
    color: '#FFFFFF',
    fontSize: 48,
    fontWeight: '900',
  },
  ipMessageContainer: {
    marginBottom: 32,
  },
  ipMessage: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    lineHeight: 24,
  },
  ipSubMessage: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    lineHeight: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  // Management Section
  managementSection: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionHeader: {
    marginBottom: 24,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  managementCards: {
    gap: 16,
  },
  managementCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  managementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  managementTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  managementDescription: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 20,
    lineHeight: 20,
  },
  managementActions: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 12,
  },
  managementButton: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    flex: Platform.OS === 'web' ? 1 : undefined,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButton: {
    backgroundColor: '#6D28D9',
  },
  managementButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  savingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 8,
  },
  savingText: {
    fontSize: 12,
    color: '#64748B',
  },
  // Nilai Section
  nilaiSection: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    backgroundColor: '#FFFFFF',
  },
  nilaiList: {
    gap: 16,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
  },
  mkCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  mkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  mkInfo: {
    flex: 1,
    marginRight: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  mkIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  mkTextInfo: {
    flex: 1,
  },
  mkNama: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  mkKode: {
    fontSize: 12,
    color: '#64748B',
  },
  nilaiDisplay: {
    alignItems: 'flex-end',
  },
  nilaiAngka: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
    fontWeight: '500',
  },
  nilaiHurufContainer: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 50,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  nilaiHuruf: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  mkControls: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 16,
  },
  controlsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  controlsLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  nilaiButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  nilaiButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    minWidth: 50,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  nilaiButtonActive: {
    borderWidth: 0,
  },
  nilaiButtonText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  nilaiButtonTextActive: {
    color: '#FFFFFF',
  },
  deleteButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deleteButtonText: {
    fontSize: 12,
    color: '#DC2626',
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 48,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    maxWidth: 500,
    alignSelf: 'center',
    width: '100%',
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyButton: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  // Legend Section
  legendSection: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
  },
  legendCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  legendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: Platform.OS === 'web' ? 1 : 0,
    minWidth: 140,
    gap: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  legendFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  legendNote: {
    fontSize: 12,
    color: '#64748B',
    fontStyle: 'italic',
  },
  // Modal / Add MK
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    color: '#1E293B',
    backgroundColor: '#F8FAFC',
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  modalButtonPrimary: {
    backgroundColor: '#7C3AED',
  },
  modalButtonSecondary: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalButtonPrimaryText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  modalButtonSecondaryText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
  },
});