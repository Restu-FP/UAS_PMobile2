export interface MataKuliah {
  kode: string;
  nama: string;
  sks: number;
  nilaiAngka: number;
  nilaiHuruf: string;
}

export interface DataAkademik {
  nim: string;
  nama: string;
  fakultas: string;
  prodi: string;
  semester: number;
  ip: number;
  ipk: number;
  totalSKS: number;
  totalMataKuliah: number;
  mataKuliah: MataKuliah[];
}

export interface StatistikAkademik {
  totalSKS: number;
  totalMataKuliah: number;
  semester: number;
  status: string;
  ip: number;
  ipk: number;
}