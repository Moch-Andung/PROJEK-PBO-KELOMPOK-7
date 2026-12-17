// util.js - konstanta & fungsi bantu tanggal
export const HARI = 86400000; // milidetik dalam satu hari
export const hariIni = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
export const parseTgl = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); };
