import { DataAkademik, MataKuliah, StatistikAkademik } from '@/types/akademik';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'AKADEMIK_DATA';

// Data default
const DEFAULT_DATA: DataAkademik = {
  nim: '232505010',
  nama: 'Ahmadhan Syafiere Rowahul Akhbar',
  fakultas: 'Fakultas Teknik',
  prodi: 'Teknik Informatika',
  semester: 5,
  ip: 3.75,
  ipk: 3.68,
  totalSKS: 120,
  totalMataKuliah: 40,
  mataKuliah: [
    { kode: 'TIF301', nama: 'Pemrograman Mobile', sks: 3, nilaiAngka: 4.0, nilaiHuruf: 'A' },
    { kode: 'TIF302', nama: 'Basis Data Lanjut', sks: 3, nilaiAngka: 3.7, nilaiHuruf: 'A-' },
    { kode: 'TIF303', nama: 'Jaringan Komputer', sks: 3, nilaiAngka: 3.3, nilaiHuruf: 'B+' },
    { kode: 'TIF304', nama: 'Algoritma Lanjut', sks: 3, nilaiAngka: 4.0, nilaiHuruf: 'A' },
    { kode: 'TIF305', nama: 'Sistem Operasi', sks: 3, nilaiAngka: 3.3, nilaiHuruf: 'B+' },
  ]
};

// Fungsi menghitung IP
export const hitungIP = (mataKuliah: MataKuliah[]): number => {
  if (mataKuliah.length === 0) return 0;
  const totalSKS = mataKuliah.reduce((sum, mk) => sum + mk.sks, 0);
  const totalNilai = mataKuliah.reduce((sum, mk) => sum + (mk.nilaiAngka * mk.sks), 0);
  return totalNilai / totalSKS;
};

// Fungsi update nilai huruf berdasarkan nilai angka
export const updateNilaiHuruf = (nilaiAngka: number): string => {
  if (nilaiAngka >= 3.5) return 'A';
  if (nilaiAngka >= 3.0) return 'B+';
  if (nilaiAngka >= 2.5) return 'B';
  if (nilaiAngka >= 2.0) return 'C+';
  return 'C';
};

// Load data dari storage
export const loadDataAkademik = async (): Promise<DataAkademik> => {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY);
    if (storedData) {
      return JSON.parse(storedData);
    }
    // Simpan data default pertama kali
    await saveDataAkademik(DEFAULT_DATA);
    return DEFAULT_DATA;
  } catch (error) {
    console.error('Error loading akademik data:', error);
    return DEFAULT_DATA;
  }
};

// Save data ke storage
export const saveDataAkademik = async (data: DataAkademik): Promise<boolean> => {
  try {
    // Hitung ulang IP berdasarkan mata kuliah terkini
    const ip = hitungIP(data.mataKuliah);
    const updatedData = {
      ...data,
      ip: ip,
      totalSKS: data.mataKuliah.reduce((sum, mk) => sum + mk.sks, 0),
      totalMataKuliah: data.mataKuliah.length
    };

    const jsonData = JSON.stringify(updatedData);
    await AsyncStorage.setItem(STORAGE_KEY, jsonData);
    return true;
  } catch (error) {
    console.error('Error saving akademik data:', error);
    return false;
  }
};

// Get statistik untuk dashboard
export const getStatistikAkademik = (data: DataAkademik): StatistikAkademik => {
  return {
    totalSKS: data.totalSKS,
    totalMataKuliah: data.totalMataKuliah,
    semester: data.semester,
    status: 'AKTIF',
    ip: data.ip,
    ipk: data.ipk
  };
};

// Tambah mata kuliah baru
export const tambahMataKuliah = async (data: DataAkademik, mk: Omit<MataKuliah, 'kode'>): Promise<DataAkademik> => {
  const newMk: MataKuliah = {
    ...mk,
    kode: `TIF${300 + data.mataKuliah.length + 1}`
  };

  const newData = {
    ...data,
    mataKuliah: [...data.mataKuliah, newMk]
  };

  await saveDataAkademik(newData);
  return newData;
};

// Update nilai mata kuliah
export const updateNilaiMataKuliah = async (data: DataAkademik, index: number, nilaiAngka: number): Promise<DataAkademik> => {
  const newMataKuliah = [...data.mataKuliah];
  newMataKuliah[index] = {
    ...newMataKuliah[index],
    nilaiAngka,
    nilaiHuruf: updateNilaiHuruf(nilaiAngka)
  };

  const newData = {
    ...data,
    mataKuliah: newMataKuliah
  };

  await saveDataAkademik(newData);
  return newData;
};

// Hapus mata kuliah
export const hapusMataKuliah = async (data: DataAkademik, index: number): Promise<DataAkademik> => {
  const newMataKuliah = data.mataKuliah.filter((_, i) => i !== index);
  const newData = {
    ...data,
    mataKuliah: newMataKuliah
  };

  await saveDataAkademik(newData);
  return newData;
};