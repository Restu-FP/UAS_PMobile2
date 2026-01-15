export interface Biodata {
  nama: string;
  nim: string;
  prodi: string;
  alamat: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  jenis_kelamin?: string;
  no_telepon?: string;
  email?: string;
  foto?: any;
}

export const DUMMY_BIODATA: Biodata = {
  nama: 'Muhammad Rizki Pratama',
  nim: '2021051001',
  prodi: 'Sistem Informasi A',
  alamat: 'Jl. Merdeka No. 123, Bandung, Jawa Barat 40123',
  tempat_lahir: 'Bandung',
  tanggal_lahir: '2003-05-15',
  jenis_kelamin: 'Laki-laki',
  no_telepon: '081234567890',
  email: 'rizki.pratama@mahasiswa.ac.id',
  foto: null,
};
