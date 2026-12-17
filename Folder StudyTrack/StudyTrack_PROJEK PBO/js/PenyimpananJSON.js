import { buatTugas } from "./TugasTurunan.js";

/* ===== PenyimpananJSON ===== */
export class PenyimpananJSON {
  #namaFile;
  constructor(namaFile) { this.#namaFile = namaFile; }
  simpan(daftar) { try { localStorage.setItem(this.#namaFile, JSON.stringify(daftar)); } catch (e) {} }
  muat() { try { const r = localStorage.getItem(this.#namaFile); return r ? JSON.parse(r).map(buatTugas) : null; } catch (e) { return null; } }
}

