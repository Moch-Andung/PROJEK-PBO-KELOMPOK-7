import { Tugas } from "./Tugas.js";
import { buatTugas } from "./TugasTurunan.js";
import { ManajerTugas } from "./ManajerTugas.js";

/* ===== AplikasiStudyTrack (lapisan tampilan / UI) ===== */
export class AplikasiStudyTrack {
  #manajer = new ManajerTugas(); #edit = null; #konfirmasi = null;
  constructor() { this.$ = id => document.getElementById(id); this.#bind(); this.tampilkanTabel(); }
  #bind() {
    ["q","fm","fs","fj"].forEach(i => this.$(i).addEventListener("input", () => this.tampilkanTabel()));
    this.$("tambah").onclick = () => this.#buka(null);
    this.$("batal").onclick = () => this.$("dlg").close();
    this.$("simpan").onclick = () => this.#kirim();
    this.$("csv").onclick = () => { this.$("csvt").value = this.#manajer.ekspor_csv(); this.$("dcsv").showModal(); };
    this.$("tutup").onclick = () => this.$("dcsv").close();
    this.$("unduh").onclick = () => this.#unduhCsv();
    this.$("salin").onclick = async () => { this.$("csvt").select(); try { await navigator.clipboard.writeText(this.$("csvt").value); this.$("salin").textContent = "Tersalin ✓"; } catch (e) { document.execCommand && document.execCommand("copy"); } };
    this.$("tb").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      const t = this.#lihat()[+b.dataset.i], idx = this.#manajer.indexDari(t);
      if (b.dataset.a === "ubah") this.#buka(t);
      if (b.dataset.a === "hapus") { if (this.#konfirmasi === t) { this.#manajer.hapus(idx); this.#konfirmasi = null; } else this.#konfirmasi = t; this.tampilkanTabel(); }
      if (b.dataset.a === "next") { t.status = Tugas.STATUS[(Tugas.STATUS.indexOf(t.status) + 1) % 3]; this.#manajer.ubah(idx, t); this.tampilkanTabel(); }
    };
    document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
      document.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b));
      this.$("app").hidden = b.dataset.t !== "app"; this.$("oop").hidden = b.dataset.t !== "oop";
    });
    this.$("tema").onclick = () => { const r = document.documentElement, dark = getComputedStyle(r).colorScheme.includes("dark"); r.dataset.theme = dark ? "light" : "dark"; };
  }
  // Unduh CSV sungguhan (berfungsi saat dijalankan lokal/Live Server)
  #unduhCsv() {
    const blob = new Blob(["\ufeff" + this.#manajer.ekspor_csv()], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "studytrack.csv"; a.click(); URL.revokeObjectURL(a.href);
  }
  #lihat() {
    const m = this.#manajer;
    return m.urutkanPrioritas(m.filter(this.$("fm").value, this.$("fs").value, this.$("fj").value, m.cari(this.$("q").value)));
  }
  #buka(t) {
    this.#edit = t; this.$("err").textContent = "";
    this.$("jd").textContent = t ? "Ubah tugas" : "Tambah tugas";
    this.$("fJudul").value = t ? t.judul : ""; this.$("fMk").value = t ? t.mataKuliah : "";
    this.$("fJenis").value = t ? t.jenis : "Kuliah"; this.$("fDl").value = t ? t.deadline : "";
    this.$("fSt").value = t ? t.status : "Belum"; this.$("dlg").showModal();
  }
  #kirim() {
    try {
      const o = { jenis: this.$("fJenis").value, judul: this.$("fJudul").value, mataKuliah: this.$("fMk").value, deadline: this.$("fDl").value, status: this.$("fSt").value };
      const baru = buatTugas(o);                     // polimorfik: kelas ditentukan jenis
      if (this.#edit) this.#manajer.ubah(this.#manajer.indexDari(this.#edit), baru); else this.#manajer.tambah(baru);
      this.$("dlg").close(); this.tampilkanTabel();
    } catch (e) { this.$("err").textContent = e.message; }
  }
  tampilkanTabel() {
    const m = this.#manajer, semua = m.semua, tot = semua.length, pct = m.persentaseSelesai();
    const aktif = semua.filter(t => t.status !== "Selesai"), telat = aktif.filter(t => t.sisaHari() < 0).length;
    this.$("stats").innerHTML = `<div class="card stat"><b>${tot}</b><small>Total tugas</small></div><div class="card stat"><b>${aktif.length}</b><small>Belum selesai</small></div><div class="card stat"><b>${telat}</b><small>Terlambat</small></div><div class="card stat"><b>${pct}%</b><small>Selesai</small><div class="bar"><i style="width:${pct}%"></i></div></div>`;
    const mk = [...new Set(semua.map(t => t.mataKuliah))].sort(), cur = this.$("fm").value;
    this.$("fm").innerHTML = '<option value="">Semua matkul</option>' + mk.map(x => `<option ${x === cur ? "selected" : ""}>${this.#h(x)}</option>`).join("");
    this.$("mkl").innerHTML = mk.map(x => `<option value="${this.#h(x)}">`).join("");
    const rows = this.#lihat();
    this.$("tb").innerHTML = rows.length ? rows.map((t, i) => {
      const s = t.sisaHari(), done = t.status === "Selesai";
      const warna = done ? "gry" : s < 0 || s <= 2 ? "red" : s <= 7 ? "yel" : "grn";
      const ket = done ? "selesai" : s < 0 ? `terlambat ${-s} hari` : s === 0 ? "hari ini" : `${s} hari lagi`;
      const stw = { Belum: "gry", Sedang: "yel", Selesai: "grn" }[t.status];
      return `<tr><td><b>${t.hitungPrioritas()}</b></td><td title="${this.#h(t.info())}"><b>${this.#h(t.judul)}</b><div class="jenis">${this.#h(t.mataKuliah)}</div></td><td>${t.jenis}</td><td><span class="pill ${warna}">${t.deadline}</span><div class="jenis">${ket}</div></td><td><button class="pill ${stw}" data-a="next" data-i="${i}" style="border:0;cursor:pointer" title="Klik untuk ganti status">${t.status}</button></td><td class="act"><button class="btn g s" data-a="ubah" data-i="${i}">Ubah</button> <button class="btn s ${this.#konfirmasi === t ? "d" : "g"}" data-a="hapus" data-i="${i}">${this.#konfirmasi === t ? "Yakin?" : "Hapus"}</button></td></tr>`;
    }).join("") : '<tr><td colspan="6" class="empty">Belum ada tugas yang cocok. Klik “+ Tambah tugas”.</td></tr>';
  }
  #h(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
}

