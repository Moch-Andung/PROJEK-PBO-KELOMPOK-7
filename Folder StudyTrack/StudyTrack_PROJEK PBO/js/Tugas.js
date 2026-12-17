import { HARI, hariIni, parseTgl } from "./util.js";

/* ===== KELAS INDUK: Tugas (Encapsulation) ===== */
export class Tugas {
  #judul; #mataKuliah; #deadline; #status;       // atribut private
  static STATUS = ["Belum","Sedang","Selesai"];
  constructor(judul, mataKuliah, deadline, status = "Belum") {
    this.judul = judul; this.mataKuliah = mataKuliah;
    this.deadline = deadline; this.status = status;   // lewat setter (validasi)
  }
  get judul() { return this.#judul; }
  set judul(v) { if (!v || !v.trim()) throw new Error("Judul tidak boleh kosong."); this.#judul = v.trim(); }
  get mataKuliah() { return this.#mataKuliah; }
  set mataKuliah(v) { if (!v || !v.trim()) throw new Error("Mata kuliah tidak boleh kosong."); this.#mataKuliah = v.trim(); }
  get deadline() { return this.#deadline; }
  set deadline(v) { if (!/^\d{4}-\d{2}-\d{2}$/.test(v || "") || isNaN(parseTgl(v))) throw new Error("Deadline tidak valid."); this.#deadline = v; }
  get status() { return this.#status; }
  set status(v) { if (!Tugas.STATUS.includes(v)) throw new Error("Status tidak valid."); this.#status = v; }
  get jenis() { return "Umum"; }
  sisaHari() { return Math.round((parseTgl(this.#deadline) - hariIni()) / HARI); }
  _bobotJenis() { return 0; }                       // di-override subclass
  _bobotUrgensi() { const s = this.sisaHari(); return s <= 0 ? 50 : s <= 2 ? 40 : s <= 7 ? 25 : 10; }
  hitungPrioritas() { return this.#status === "Selesai" ? 0 : this._bobotJenis() + this._bobotUrgensi(); }
  info() { return `[${this.jenis}] ${this.#judul} – ${this.#mataKuliah}`; }
  toJSON() { return { jenis: this.jenis, judul: this.#judul, mataKuliah: this.#mataKuliah, deadline: this.#deadline, status: this.#status }; }
}
