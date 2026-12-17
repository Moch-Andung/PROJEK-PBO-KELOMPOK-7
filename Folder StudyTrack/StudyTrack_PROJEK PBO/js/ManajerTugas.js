import { HARI, hariIni } from "./util.js";
import { TugasKuliah, TugasPraktikum, TugasProject } from "./TugasTurunan.js";
import { PenyimpananJSON } from "./PenyimpananJSON.js";

/* ===== ManajerTugas (logika bisnis, terpisah dari tampilan) ===== */
export class ManajerTugas {
  #daftarTugas = []; #penyimpanan = new PenyimpananJSON("studytrack-data"); // komposisi
  constructor() {
    const d = this.#penyimpanan.muat();
    this.#daftarTugas = d || ManajerTugas.contoh();
    if (!d) this.#simpan();
  }
  static contoh() {
    const t = n => new Date(hariIni().getTime() + n * HARI), f = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    return [
      new TugasProject("UAS Demo Proyek PBO", "Pemrograman Berorientasi Objek", f(t(3)), "Sedang"),
      new TugasPraktikum("Laporan Praktikum Basis Data", "Basis Data", f(t(1))),
      new TugasKuliah("Rangkuman Bab 5", "Sistem Informasi", f(t(9))),
      new TugasKuliah("Kuis Statistika", "Statistika", f(t(-2)), "Selesai")];
  }
  #simpan() { this.#penyimpanan.simpan(this.#daftarTugas); }
  get semua() { return [...this.#daftarTugas]; }
  tambah(tugas) { this.#daftarTugas.push(tugas); this.#simpan(); }
  ubah(index, tugas) { this.#daftarTugas[index] = tugas; this.#simpan(); }
  hapus(index) { this.#daftarTugas.splice(index, 1); this.#simpan(); }
  indexDari(t) { return this.#daftarTugas.indexOf(t); }
  cari(kataKunci) { const k = (kataKunci || "").toLowerCase(); return this.#daftarTugas.filter(t => (t.judul + " " + t.mataKuliah).toLowerCase().includes(k)); }
  // "overloading" gaya JS: parameter opsional -> kombinasi filter berbeda
  filter(matkul = "", status = "", jenis = "", sumber = this.#daftarTugas) {
    return sumber.filter(t => (!matkul || t.mataKuliah === matkul) && (!status || t.status === status) && (!jenis || t.jenis === jenis));
  }
  urutkanPrioritas(daftar = this.#daftarTugas) { return [...daftar].sort((a, b) => b.hitungPrioritas() - a.hitungPrioritas() || a.deadline.localeCompare(b.deadline)); }
  persentaseSelesai() { const n = this.#daftarTugas.length; return n ? Math.round(this.#daftarTugas.filter(t => t.status === "Selesai").length / n * 1000) / 10 : 0; }
  ekspor_csv() {
    const esc = v => `"${String(v).replace(/"/g, '""')}"`;
    return ["Judul,Mata Kuliah,Jenis,Deadline,Status,Prioritas"].concat(
      this.urutkanPrioritas().map(t => [t.judul, t.mataKuliah, t.jenis, t.deadline, t.status, t.hitungPrioritas()].map(esc).join(","))).join("\n");
  }
}

