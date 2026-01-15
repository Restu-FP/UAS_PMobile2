import { auth } from '@/firebase/config';
import { getUserDoc, updateUserDoc } from '@/services/userService';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';

const STORAGE_KEY = 'KHS_DATA';

interface MataKuliah {
  kode: string;
  nama: string;
  sks: number;
  nilaiAngka: number;
  nilaiHuruf: string;
}

const DEFAULT_MATA_KULIAH: MataKuliah[] = [
  { kode: 'TIF301', nama: 'Pemrograman Mobile', sks: 3, nilaiAngka: 4.0, nilaiHuruf: 'A' },
  { kode: 'TIF302', nama: 'Basis Data Lanjut', sks: 3, nilaiAngka: 3.7, nilaiHuruf: 'A-' },
  { kode: 'TIF303', nama: 'Jaringan Komputer', sks: 3, nilaiAngka: 3.3, nilaiHuruf: 'B+' },
  { kode: 'TIF304', nama: 'Algoritma Lanjut', sks: 3, nilaiAngka: 4.0, nilaiHuruf: 'A' },
  { kode: 'TIF305', nama: 'Sistem Operasi', sks: 3, nilaiAngka: 3.3, nilaiHuruf: 'B+' },
];

const hitungIP = (mataKuliah: MataKuliah[]) => {
  if (mataKuliah.length === 0) return 0;
  const totalSKS = mataKuliah.reduce((sum, mk) => sum + mk.sks, 0);
  const totalNilai = mataKuliah.reduce((sum, mk) => sum + (mk.nilaiAngka * mk.sks), 0);
  return totalNilai / totalSKS;
};

interface DashboardScreenProps {
  userData?: any;
  onLogout?: () => void;
}

const DUMMY_DATA = {
  fakultas: 'FKOM',
  prodi: 'Sistem Informasi A',
  semester: 5,
  ipk: 3.68,
};

export default function DashboardScreen({ userData, onLogout }: DashboardScreenProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isNarrow = width < 700;
  const [mataKuliah, setMataKuliah] = useState<MataKuliah[]>([]);
  const [loading, setLoading] = useState(true);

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
      setMataKuliah(DEFAULT_MATA_KULIAH);
    } finally {
      setLoading(false);
    }
  };

  // Hitung statistik real-time dari data
  const totalSKS = mataKuliah.reduce((sum, mk) => sum + mk.sks, 0);
  const totalMataKuliah = mataKuliah.length;
  const ip = hitungIP(mataKuliah);

  const academicStats = [
    { 
      label: 'TOTAL SKS', 
      value: totalSKS.toString(), 
      color: '#7C3AED',
      icon: 'book' as const
    },
    { 
      label: 'MATA KULIAH', 
      value: totalMataKuliah.toString(), 
      color: '#10B981',
      icon: 'library' as const
    },
    { 
      label: 'SEMESTER', 
      value: DUMMY_DATA.semester.toString(), 
      color: '#F59E0B',
      icon: 'school' as const
    },
    { 
      label: 'STATUS', 
      value: 'AKTIF', 
      color: '#8B5CF6',
      icon: 'checkmark-circle' as const
    },
  ];

  const quickActions = [
    { 
      icon: 'document-text' as const, 
      title: 'Lihat KHS', 
      description: 'Kartu Hasil Studi', 
      action: () => router.push('/(tabs)/khs'), 
      color: '#7C3AED' 
    },
    { 
      icon: 'calendar' as const, 
      title: 'Jadwal Kuliah', 
      description: 'Lihat jadwal semester', 
      action: () => router.push('/(tabs)/jadwal_kuliah'), 
      color: '#10B981' 
    },
    { 
      icon: 'list' as const, 
      title: 'Transkrip', 
      description: 'Nilai keseluruhan', 
      action: () => router.push('/(tabs)/transkip_nilai'), 
      color: '#F59E0B' 
    },
    { 
      icon: 'person' as const, 
      title: 'Profil', 
      description: 'Edit data diri', 
      action: () => router.push('/(tabs)/profile'), 
      color: '#8B5CF6' 
    },
  ];

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7C3AED" />
          <Text style={styles.loadingText}>Memuat data dashboard...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.webInner}>

          {/* Welcome Header */}
          <View style={styles.welcomeSection}>
            <View style={styles.welcomeContent}>
              <View style={styles.welcomeText}>
                <Text style={styles.welcomeTitle}>
                  Selamat Datang, {userData?.name?.split(' ')[0] || 'Mahasiswa'}! 👋
                </Text>
                <Text style={styles.welcomeSubtitle}>
                  Mari pantau perkembangan akademik Anda hari ini
                </Text>
              </View>
              <View style={styles.dateBadge}>
                <Ionicons name="time" size={16} color="#64748B" />
                <Text style={styles.dateText}>
                  {new Date().toLocaleDateString('id-ID', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </Text>
              </View>
            </View>
          </View>

          {/* Profile Card */}
          <View style={styles.profileSection}>
            <View style={[styles.profileCard, isNarrow && styles.profileCardNarrow]}>
              <View style={[styles.profileContent, isNarrow && styles.profileContentNarrow]}>
                <View style={[styles.avatarContainer, isNarrow && styles.avatarContainerNarrow]}>
                  {userData?.profileImage ? (
                    <Image
                      source={{ uri: userData.profileImage }}
                      style={styles.avatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <Ionicons name="person" size={32} color="#FFFFFF" />
                    </View>
                  )}
                </View>
                <View style={[styles.profileInfo, isNarrow && styles.profileInfoNarrow]}>
                  <Text style={styles.profileName}>
                    {userData?.name || 'User'}
                  </Text>
                  <View style={styles.profileDetails}>
                    <View style={styles.detailItem}>
                      <Ionicons name="id-card" size={14} color="#7C3AED" />
                      <Text style={styles.profileNim}>
                        {userData?.nim || '---'}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Ionicons name="mail" size={14} color="#64748B" />
                      <Text style={styles.profileEmail}>
                        {userData?.email || auth.currentUser?.email || 'user@student.ac.id'}
                      </Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Ionicons name="business" size={14} color="#64748B" />
                      <Text style={styles.profileProdi}>{DUMMY_DATA.prodi}</Text>
                    </View>
                  </View>
                </View>
              </View>
              <View style={styles.profileStats}>
                <View style={styles.statMini}>
                  <Ionicons name="trophy" size={20} color="#F59E0B" />
                  <View>
                    <Text style={styles.statMiniValue}>{ip.toFixed(2)}</Text>
                    <Text style={styles.statMiniLabel}>IP Semester</Text>
                  </View>
                </View>
                <View style={styles.statMini}>
                  <Ionicons name="star" size={20} color="#7C3AED" />
                  <View>
                    <Text style={styles.statMiniValue}>{DUMMY_DATA.ipk.toFixed(2)}</Text>
                    <Text style={styles.statMiniLabel}>IPK</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Academic Stats */}
          <View style={styles.statsSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Ionicons name="stats-chart" size={24} color="#1E293B" />
                <Text style={styles.sectionTitle}>Ringkasan Akademik</Text>
              </View>
              <Text style={styles.sectionSubtitle}>Pencapaian & ringkasan studi Anda</Text>
            </View>
            <View style={styles.statsGrid}>
              {academicStats.map((stat, index) => (
                <View key={index} style={[styles.statCard, isNarrow && styles.statCardNarrow]}>
                  <View style={styles.statHeader}>
                    <View style={[styles.statIconContainer, { backgroundColor: stat.color }]}>
                      <Ionicons name={stat.icon} size={20} color="#FFFFFF" />
                    </View>
                    <Text style={styles.statValue}>{stat.value}</Text>
                  </View>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <View style={[styles.statIndicator, { backgroundColor: stat.color }]} />
                </View>
              ))}
            </View>
          </View>

          {/* IP Summary */}
          <View style={styles.ipSection}>
            <View style={styles.ipCard}>
              <View style={styles.ipHeader}>
                <Ionicons name="speedometer" size={24} color="#7C3AED" />
                <Text style={styles.ipTitle}>Indeks Prestasi</Text>
              </View>
              <View style={styles.ipContainer}>
                <View style={styles.ipItem}>
                  <Text style={styles.ipLabel}>IP Semester</Text>
                  <Text style={styles.ipValue}>{ip.toFixed(2)}</Text>
                  <View style={styles.ipProgress}>
                    <View 
                      style={[
                        styles.ipProgressFill, 
                        { width: `${(ip / 4.0) * 100}%`, backgroundColor: '#7C3AED' }
                      ]} 
                    />
                  </View>
                  <Text style={styles.ipDescription}>Semester {DUMMY_DATA.semester}</Text>
                </View>
                <View style={styles.ipDivider} />
                <View style={styles.ipItem}>
                  <Text style={styles.ipLabel}>IPK Kumulatif</Text>
                  <Text style={styles.ipValue}>{DUMMY_DATA.ipk.toFixed(2)}</Text>
                  <View style={styles.ipProgress}>
                    <View 
                      style={[
                        styles.ipProgressFill, 
                        { width: `${(DUMMY_DATA.ipk / 4.0) * 100}%`, backgroundColor: '#10B981' }
                      ]} 
                    />
                  </View>
                  <Text style={styles.ipDescription}>Kumulatif hingga saat ini</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.actionsSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Ionicons name="flash" size={24} color="#1E293B" />
                <Text style={styles.sectionTitle}>Akses Cepat</Text>
              </View>
              <Text style={styles.sectionSubtitle}>Fitur-fitur penting untuk Anda</Text>
            </View>
            <View style={styles.actionsGrid}>
              {quickActions.map((action, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.actionCard, isNarrow && styles.actionCardNarrow]}
                  onPress={action.action}
                  activeOpacity={0.8}
                >
                  <View style={styles.actionIconContainer}>
                    <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
                      <Ionicons name={action.icon} size={24} color="#FFFFFF" />
                    </View>
                  </View>
                  <View style={styles.actionContent}>
                    <Text style={styles.actionTitle}>{action.title}</Text>
                    <Text style={styles.actionDescription}>{action.description}</Text>
                  </View>
                  <View style={styles.actionChevron}>
                    <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* System Info */}
          <View style={styles.systemSection}>
            <View style={[styles.systemCard, isNarrow && styles.systemCardNarrow]}>
              <View style={styles.systemHeader}>
                <View style={styles.systemTitleContainer}>
                  <Ionicons name="settings" size={20} color="#1E293B" />
                  <Text style={styles.systemTitle}>Informasi Sistem</Text>
                </View>
                <View style={styles.statusBadge}>
                  <Ionicons name="checkmark-circle" size={12} color="#16A34A" />
                  <Text style={styles.statusText}>TERSINKRONISASI</Text>
                </View>
              </View>
              <View style={styles.systemInfo}>
                <View style={styles.infoRow}>
                  <View style={styles.infoLabelContainer}>
                    <Ionicons name="shield-checkmark" size={14} color="#64748B" />
                    <Text style={styles.infoLabel}>Authentication</Text>
                  </View>
                  <Text style={styles.infoValue}>Firebase Auth</Text>
                </View>
                <View style={styles.infoRow}>
                  <View style={styles.infoLabelContainer}>
                    <Ionicons name="key" size={14} color="#64748B" />
                    <Text style={styles.infoLabel}>User ID</Text>
                  </View>
                  <Text style={styles.infoValue}>{auth.currentUser?.uid.substring(0, 8) || 'N/A'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <View style={styles.infoLabelContainer}>
                    <Ionicons name="library" size={14} color="#64748B" />
                    <Text style={styles.infoLabel}>Mini-SIAKAD</Text>
                  </View>
                  <Text style={styles.infoValue}>{totalMataKuliah} MK</Text>
                </View>
                <View style={styles.infoRow}>
                  <View style={styles.infoLabelContainer}>
                    <Ionicons name="cloud" size={14} color="#64748B" />
                    <Text style={styles.infoLabel}>Storage</Text>
                  </View>
                  <Text style={styles.infoValue}>AsyncStorage</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <Ionicons name="school" size={16} color="#94A3B8" />
            <Text style={styles.footerText}>© 2024 KHS Mobile • Sistem Informasi Akademik</Text>
            <Text style={styles.footerVersion}>v2.0.0</Text>
          </View>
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
  content: {
    flex: 1,
  },
  webInner: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  // Welcome Section
  welcomeSection: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
  },
  welcomeContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#64748B',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  dateText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  // Profile Section
  profileSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  profileCardNarrow: {
    padding: 20,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileContentNarrow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 16,
  },
  avatarContainer: {
    marginRight: 20,
  },
  avatarContainerNarrow: {
    marginRight: 0,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#F1F5F9',
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#F1F5F9',
  },
  profileInfo: {
    flex: 1,
  },
  profileInfoNarrow: {
    width: '100%',
  },
  profileName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },
  profileDetails: {
    gap: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileNim: {
    fontSize: 14,
    fontWeight: '700',
    color: '#7C3AED',
  },
  profileEmail: {
    fontSize: 14,
    color: '#64748B',
  },
  profileProdi: {
    fontSize: 14,
    color: '#64748B',
  },
  profileStats: {
    flexDirection: 'row',
    gap: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  statMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statMiniValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
  },
  statMiniLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  // Stats Section
  statsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  statCard: {
    flexBasis: '48%',
    maxWidth: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  statCardNarrow: {
    flexBasis: '100%',
    maxWidth: '100%',
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1E293B',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  statIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  // IP Section
  ipSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  ipCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  ipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  ipTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },
  ipContainer: {
    flexDirection: 'row',
  },
  ipItem: {
    flex: 1,
    alignItems: 'center',
  },
  ipLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  ipValue: {
    fontSize: 48,
    fontWeight: '900',
    color: '#7C3AED',
    marginBottom: 12,
  },
  ipProgress: {
    width: '80%',
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  ipProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  ipDescription: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  ipDivider: {
    width: 1,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 20,
  },
  // Actions Section
  actionsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  actionsGrid: {
    gap: 16,
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  actionCardNarrow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIconContainer: {
    marginRight: 16,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 14,
    color: '#64748B',
  },
  actionChevron: {
    marginLeft: 8,
  },
  // System Section
  systemSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  systemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  systemCardNarrow: {
    padding: 20,
  },
  systemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  systemTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  systemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16A34A',
    letterSpacing: 0.5,
  },
  systemInfo: {
    gap: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
  // Footer
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  footerVersion: {
    fontSize: 11,
    color: '#CBD5E1',
    fontWeight: '500',
  },
});