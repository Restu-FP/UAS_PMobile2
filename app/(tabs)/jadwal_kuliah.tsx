import React from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');

// Representasi jadwal untuk 2 kelas paralel (S1 SI / A dan S1 SI / B)
const TIMESLOTS = [
  '07:30 - 09:10',
  '09:20 - 11:00',
  '11:10 - 12:30',
  '12:30 - 13:20',
  '13:30 - 15:10',
  '15:30 - 17:10'
];

// Contoh data yang disusun sesuai match gambar (semester 5, S1 SI A / B)
const jadwalTable = {
  Senin: {
    '07:30 - 09:10': { A: { nama: 'Bahasa Inggris III (Conversation)', ruang: 'A203', dosen: 'Eva Meidi Kulsum, S.Hum., M.Pd' }, B: null },
    '09:20 - 11:00': { A: null, B: null },
    '11:10 - 12:30': { A: { nama: 'Shalat Dzuhur', ruang: null }, B: { nama: 'Shalat Dzuhur', ruang: null } },
    '12:30 - 13:20': { A: { nama: 'Pemrograman Mobile 2', ruang: 'B302', dosen: 'Iin Solihin, S.T., M.Kom' }, B: { nama: 'Bahasa Inggris III (Conversation)', ruang: null, dosen: 'Eva Meidi Kulsum' } },
  },
  Selasa: {
    '07:30 - 09:10': { A: { nama: 'Manajemen Resiko TI', ruang: 'A301', dosen: 'Miki Wijaya, S.T., M.Kom' }, B: { nama: 'Rekayasa Sistem Informasi', ruang: 'A212', dosen: 'Muhamad Fahmi Nugraha, M.Kom' } },
    '09:20 - 11:00': { A: null, B: null },
    '11:10 - 12:30': { A: { nama: 'Shalat Dzuhur' }, B: { nama: 'Shalat Dzuhur' } },
    '12:30 - 13:20': { A: { nama: 'Rekayasa Sistem Informasi', ruang: 'A212' }, B: { nama: 'Pemrograman Mobile 2', ruang: 'A212' } },
  },
  Rabu: {
    '07:30 - 09:10': { A: { nama: 'Kontrol dan Audit Sistem Informasi', ruang: 'A203', dosen: 'Nano Suryana, S.E., M.Kom.' }, B: { nama: 'Testing & Implementasi SI', ruang: 'A203', dosen: 'Sofia Dewi, S.T., M.Kom' } },
    '09:20 - 11:00': { A: null, B: null },
    '11:10 - 12:30': { A: { nama: 'Shalat Dzuhur' }, B: { nama: 'Shalat Dzuhur' } },
  },
  Kamis: {
    '07:30 - 09:10': { A: { nama: 'Leadership and Communication Skill', ruang: 'A203' }, B: { nama: 'Statistik Komputasi', ruang: null } },
    '09:20 - 11:00': { A: { nama: 'Statistik Komputasi', ruang: 'Lab Jaringan' }, B: null },
    '11:10 - 12:30': { A: { nama: 'Shalat Dzuhur' }, B: { nama: 'Shalat Dzuhur' } },
  },
  Jumat: {
    '07:30 - 09:10': { A: null, B: null },
    '09:20 - 11:00': { A: null, B: null },
    '11:10 - 13:00': { A: { nama: 'Shalat Jumat' }, B: { nama: 'Shalat Jumat' } },
  }
};

export default function JadwalKuliahScreen() {
  const days = Object.keys(jadwalTable);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} horizontal={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Jadwal Kuliah</Text>
          <Text style={styles.subtitle}>Semester 5 — S1 SI A / B</Text>
        </View>

        {/* Table-like layout: Time column + two class columns */}
        <View style={styles.tableContainer}>
          {/* Header row */}
          <View style={styles.tableHeaderRow}>
            <View style={[styles.tableCell, styles.timeHeader]}>
              <Text style={styles.timeHeaderText}>WAKTU</Text>
            </View>
            <View style={[styles.tableCell, styles.sectionHeader]}>
              <Text style={styles.sectionHeaderText}>S1 SI / A</Text>
            </View>
            <View style={[styles.tableCell, styles.sectionHeader] }>
              <Text style={styles.sectionHeaderText}>S1 SI / B</Text>
            </View>
          </View>

          {/* For each day, render a sub-header and timeslots */}
          {days.map((day) => {
            const dayObj = (jadwalTable as any)[day] || {};
            return (
              <View key={day} style={styles.dayBlock}>
                <View style={styles.dayHeader}>
                  <Text style={styles.dayHeaderText}>{day.toUpperCase()}</Text>
                </View>

                {Object.keys(dayObj).map((slot) => {
                  const entry = dayObj[slot];
                  return (
                    <View key={slot} style={styles.tableRow}>
                      <View style={[styles.tableCell, styles.timeCell]}>
                        <Text style={styles.timeText}>{slot}</Text>
                      </View>

                      <View style={[styles.tableCell, styles.sectionCell]}>
                        {entry.A ? (
                          <View>
                            <Text style={styles.courseName}>{entry.A.nama}</Text>
                            {entry.A.ruang ? <Text style={styles.metaText}>{entry.A.ruang}</Text> : null}
                            {entry.A.dosen ? <Text style={styles.metaText}>{entry.A.dosen}</Text> : null}
                          </View>
                        ) : (
                          <Text style={styles.emptyText}>—</Text>
                        )}
                      </View>

                      <View style={[styles.tableCell, styles.sectionCell]}>
                        {entry.B ? (
                          <View>
                            <Text style={styles.courseName}>{entry.B.nama}</Text>
                            {entry.B.ruang ? <Text style={styles.metaText}>{entry.B.ruang}</Text> : null}
                            {entry.B.dosen ? <Text style={styles.metaText}>{entry.B.dosen}</Text> : null}
                          </View>
                        ) : (
                          <Text style={styles.emptyText}>—</Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 Sistem Informasi Akademik</Text>
          <Text style={styles.footerVersion}>v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 16 },
  header: { marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: '#111827' },
  subtitle: { fontSize: 14, color: '#374151', marginTop: 4 },
  tableContainer: { marginTop: 12 },
  tableHeaderRow: { flexDirection: 'row', marginBottom: 8 },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingVertical: 10 },
  tableCell: { paddingHorizontal: 8 },
  timeHeader: { flex: 0.9, backgroundColor: '#3B82F6', justifyContent: 'center', alignItems: 'center', paddingVertical: 8, borderTopLeftRadius: 8, borderBottomLeftRadius: 8 },
  timeHeaderText: { fontWeight: '700', color: '#FFFFFF' },
  sectionHeader: { flex: 1.6, backgroundColor: '#1E40AF', justifyContent: 'center', alignItems: 'center', paddingVertical: 8 },
  sectionHeaderText: { color: '#FFFFFF', fontWeight: '700' },
  dayBlock: { marginBottom: 16, backgroundColor: '#F0F9FF', borderRadius: 8, overflow: 'hidden' },
  dayHeader: { backgroundColor: '#60A5FA', paddingVertical: 6, paddingHorizontal: 12 },
  dayHeaderText: { fontWeight: '800', color: '#FFFFFF' },
  timeCell: { flex: 0.9, justifyContent: 'center' },
  timeText: { color: '#374151', fontWeight: '700' },
  sectionCell: { flex: 1.6, justifyContent: 'center' },
  courseName: { fontWeight: '700', color: '#0F172A' },
  metaText: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  emptyText: { color: '#9CA3AF', fontStyle: 'italic' },
  footer: { paddingVertical: 20, alignItems: 'center' },
  footerText: { color: '#94A3B8' },
  footerVersion: { color: '#CBD5E1' },
});