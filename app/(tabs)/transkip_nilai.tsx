import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

// expand to semesters 1..5 with sample data
const transkripData = {
  semester1: [
    { kode: 'TIF101', nama: 'Pemrograman Dasar', sks: 3, nilaiHuruf: 'A', nilaiAngka: 4.0 },
    { kode: 'TIF102', nama: 'Matematika Diskrit', sks: 3, nilaiHuruf: 'A-', nilaiAngka: 3.7 },
    { kode: 'TIF103', nama: 'Pengantar TI', sks: 2, nilaiHuruf: 'A', nilaiAngka: 4.0 },
  ],
  semester2: [
    { kode: 'TIF201', nama: 'Struktur Data', sks: 3, nilaiHuruf: 'B+', nilaiAngka: 3.3 },
    { kode: 'TIF202', nama: 'Basis Data', sks: 3, nilaiHuruf: 'A', nilaiAngka: 4.0 },
    { kode: 'TIF203', nama: 'Algoritma', sks: 3, nilaiHuruf: 'A-', nilaiAngka: 3.7 },
  ],
  semester3: [
    { kode: 'TIF301', nama: 'Pemrograman Mobile', sks: 3, nilaiHuruf: 'A', nilaiAngka: 4.0 },
    { kode: 'TIF302', nama: 'Basis Data Lanjut', sks: 3, nilaiHuruf: 'A-', nilaiAngka: 3.7 },
    { kode: 'TIF303', nama: 'Jaringan Komputer', sks: 3, nilaiHuruf: 'B+', nilaiAngka: 3.3 },
  ],
  semester4: [
    { kode: 'TIF401', nama: 'Sistem Informasi Enterprise', sks: 3, nilaiHuruf: 'A-', nilaiAngka: 3.7 },
    { kode: 'TIF402', nama: 'Keamanan Informasi', sks: 3, nilaiHuruf: 'B+', nilaiAngka: 3.3 },
  ],
  semester5: [
    { kode: 'TIF501', nama: 'Pemrograman Mobile 2', sks: 3, nilaiHuruf: 'A', nilaiAngka: 4.0 },
    { kode: 'TIF502', nama: 'Rekayasa Perangkat Lunak', sks: 3, nilaiHuruf: 'A-', nilaiAngka: 3.7 },
  ]
};

interface MataKuliah {
  kode: string;
  nama: string;
  sks: number;
  nilaiHuruf: string;
  nilaiAngka: number;
}

const hitungIPSemester = (mataKuliah: MataKuliah[]) => {
  if (!mataKuliah || mataKuliah.length === 0) return 0;
  const totalSKS = mataKuliah.reduce((sum: number, mk: MataKuliah) => sum + mk.sks, 0);
  const totalNilai = mataKuliah.reduce((sum: number, mk: MataKuliah) => sum + (mk.nilaiAngka * mk.sks), 0);
  return totalNilai / totalSKS;
};

const hitungIPK = () => {
  const semuaMK = [
    ...transkripData.semester1,
    ...transkripData.semester2,
    ...transkripData.semester3,
    ...transkripData.semester4,
    ...transkripData.semester5
  ];
  return hitungIPSemester(semuaMK);
};

export default function TranskripNilaiScreen() {
  const ipk = hitungIPK();
  const totalSKS = [
    ...transkripData.semester1,
    ...transkripData.semester2,
    ...transkripData.semester3,
    ...transkripData.semester4,
    ...transkripData.semester5
  ].reduce((sum, mk) => sum + mk.sks, 0);

  const semesters = [1,2,3,4,5];

  const renderSemester = (semester: number, mataKuliah: any[]) => (
    <View style={styles.semesterContainer} key={semester}>
      <View style={styles.semesterHeader}>
        <Text style={styles.semesterTitle}>Semester {semester}</Text>
        <Text style={styles.semesterIP}>IP: {hitungIPSemester(mataKuliah).toFixed(2)}</Text>
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderText, { flex: 1 }]}>Kode</Text>
        <Text style={[styles.tableHeaderText, { flex: 4 }]}>Mata Kuliah</Text>
        <Text style={[styles.tableHeaderText, { flex: 1, textAlign: 'center' }]}>SKS</Text>
        <Text style={[styles.tableHeaderText, { flex: 1, textAlign: 'center' }]}>Nilai</Text>
      </View>

      {mataKuliah && mataKuliah.length > 0 ? mataKuliah.map((mk, index) => (
        <View key={index} style={[styles.tableRow, index % 2 === 0 ? styles.rowEven : styles.rowOdd]}>
          <Text style={[styles.tableCell, { flex: 1 }]}>{mk.kode}</Text>
          <Text style={[styles.tableCell, { flex: 4 }]}>{mk.nama}</Text>
          <Text style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>{mk.sks}</Text>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[styles.tableCell, styles.gradeText]}>{mk.nilaiHuruf}</Text>
            <Text style={styles.gradeSubText}>{mk.nilaiAngka.toFixed(1)}</Text>
          </View>
        </View>
      )) : (
        <View style={styles.emptyRow}><Text style={styles.emptyText}>Belum ada mata kuliah di semester ini</Text></View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Transkrip Nilai</Text>
          <Text style={styles.subtitle}>Indeks Prestasi Kumulatif: <Text style={styles.ipk}>{ipk.toFixed(2)}</Text></Text>
          <Text style={styles.totalSKS}>Total SKS: {totalSKS}</Text>
        </View>

        {semesters.map((s) => {
          const data = (transkripData as any)[`semester${s}`] || [];
          return renderSemester(s, data);
        })}

        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 Sistem Informasi Akademik</Text>
          <Text style={styles.footerVersion}>v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffffff' },
  content: { padding: 16 },
  header: { marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: '#0F172A' },
  subtitle: { fontSize: 14, color: '#374151', marginTop: 6 },
  ipk: { color: '#2563EB', fontWeight: '800' },
  totalSKS: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  semesterContainer: { backgroundColor: '#ffffffb7', borderRadius: 10, padding: 12, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  semesterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  semesterTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  semesterIP: { fontSize: 14, fontWeight: '700', color: '#3B82F6' },
  tableHeader: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#DBEAFE', marginBottom: 6, backgroundColor: '#EFF6FF', paddingHorizontal: 6, borderRadius: 6 },
  tableHeaderText: { fontSize: 12, fontWeight: '700', color: '#1E40AF', textTransform: 'uppercase' },
  tableRow: { flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center' },
  tableCell: { fontSize: 14, color: '#0F172A' },
  gradeText: { fontWeight: '800', color: '#111827' },
  gradeSubText: { fontSize: 11, color: '#64748B' },
  rowEven: { backgroundColor: '#FFFFFF' },
  rowOdd: { backgroundColor: '#F8FAFC' },
  emptyRow: { padding: 12, alignItems: 'center' },
  emptyText: { color: '#94A3B8', fontStyle: 'italic' },
  footer: { paddingVertical: 20, alignItems: 'center' },
  footerText: { color: '#94A3B8' },
  footerVersion: { color: '#CBD5E1' }
});