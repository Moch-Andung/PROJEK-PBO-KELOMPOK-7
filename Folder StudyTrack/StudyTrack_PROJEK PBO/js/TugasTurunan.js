import { Tugas } from "./Tugas.js";

/* ===== KELAS TURUNAN (Inheritance + Polymorphism via overriding) ===== */
export class TugasKuliah extends Tugas {
  get jenis() { return "Kuliah"; }
  _bobotJenis() { return 10; }
  hitungPrioritas() { return super.hitungPrioritas(); }
  info() { return super.info() + " (tugas harian/kuliah)"; }
}
export class TugasPraktikum extends Tugas {
  get jenis() { return "Praktikum"; }
  _bobotJenis() { return 20; }
  hitungPrioritas() { return super.hitungPrioritas(); }
  info() { return super.info() + " (laporan praktikum)"; }
}
export class TugasProject extends Tugas {
  get jenis() { return "Project"; }
  _bobotJenis() { return 30; }
  hitungPrioritas() { const p = super.hitungPrioritas(); return p ? p + 5 : 0; } // bonus kompleksitas
  info() { return super.info() + " (proyek besar)"; }
}
const PABRIK = { Kuliah: TugasKuliah, Praktikum: TugasPraktikum, Project: TugasProject };
export const buatTugas = (o) => new (PABRIK[o.jenis] || TugasKuliah)(o.judul, o.mataKuliah, o.deadline, o.status);

